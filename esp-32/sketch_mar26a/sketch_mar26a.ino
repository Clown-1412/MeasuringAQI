#include <Arduino.h>
#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include "time.h" 
#include "DHT.h"  

#include "addons/TokenHelper.h"
#include "addons/RTDBHelper.h"

// --- HẰNG SỐ CẤU HÌNH MẠNG & FIREBASE ---
#define TEN_MANG_WIFI "TRANG wifi-1"
#define MAT_KHAU_WIFI "11052004"
#define KHOA_API_FIREBASE "AIzaSyDfijANJ518MInzhlIzB-j7pFU3XqCmLBc"
#define DUONG_DAN_CO_SO_DU_LIEU "air-quality-cffb8-default-rtdb.asia-southeast1.firebasedatabase.app" 

// --- HẰNG SỐ CẤU HÌNH PHẦN CỨNG ---
#define CHAN_CAM_BIEN_NHIET_DO 26        
#define LOAI_CAM_BIEN_NHIET_DO DHT11    
#define CHAN_DOC_TIN_HIEU_BUI 36   
#define CHAN_BAT_DEN_HONG_NGOAI 23      

// --- CẤU TRÚC DỮ LIỆU ĐÓNG GÓI ---
struct CauTrucDuLieuMoiTruong {
  float NhietDo;
  float DoAm;
  float NongDoBuiPm25;
  float DienApBui; 
};

// --- BIẾN TOÀN CỤC & ĐỐI TƯỢNG (SINGLETON) ---
CauTrucDuLieuMoiTruong _DuLieuMoiTruong = {0.0, 0.0, 0.0, 0.0};
SemaphoreHandle_t _KhoaDuLieu; // 07052026: Mutex bảo vệ tranh chấp dữ liệu giữa các Task đang chạy song song

DHT _CamBienDht(CHAN_CAM_BIEN_NHIET_DO, LOAI_CAM_BIEN_NHIET_DO);
FirebaseData _DuLieuFirebase;
FirebaseAuth _XacThucFirebase;
FirebaseConfig _CauHinhFirebase;

const char* _MayChuNtp = "pool.ntp.org";

// ==========================================
// HÀM HỖ TRỢ LẤY THỜI GIAN
// ==========================================
unsigned long LayThoiGianThuc() {
  time_t ThoiGianHienTai;
  struct tm ThongTinThoiGian;
  if (!getLocalTime(&ThongTinThoiGian)) {
    Serial.println("Cảnh báo: Chưa đồng bộ được máy chủ thời gian!");
    return 0;
  }
  time(&ThoiGianHienTai);
  return ThoiGianHienTai;
}

// ==========================================
// TASK 1: ĐỌC NHIỆT ĐỘ & ĐỘ ẨM (Độ ưu tiên thấp)
// ==========================================
void TacVuDocNhietDoDoAm(void *ThamSo) {
  for (;;) {
    float NhietDoDocDuoc = _CamBienDht.readTemperature(); 
    float DoAmDocDuoc = _CamBienDht.readHumidity();    

    if (!isnan(NhietDoDocDuoc) && !isnan(DoAmDocDuoc)) {
      // Yêu cầu chìa khóa trước khi ghi đè dữ liệu dùng chung
      if (xSemaphoreTake(_KhoaDuLieu, portMAX_DELAY) == pdTRUE) {
        _DuLieuMoiTruong.NhietDo = NhietDoDocDuoc;
        _DuLieuMoiTruong.DoAm = DoAmDocDuoc;
        xSemaphoreGive(_KhoaDuLieu); // Trả lại chìa khóa
      }
    } else {
      Serial.println("Lỗi phần cứng: DHT11 không phản hồi!");
    }
    
    // Ngủ 5 giây để nhường CPU cho các tác vụ khác
    vTaskDelay(pdMS_TO_TICKS(5000));
  }
}

// ==========================================
// TASK 2: ĐỌC CẢM BIẾN BỤI PM2.5 (Độ ưu tiên cao nhất)
// ==========================================
void TacVuDocCamBienBui(void *ThamSo) {
  for (;;) {
    float TongDienAp = 0;
    int SoMauCanDoc = 10; 

    // Quá trình giao tiếp quang học siêu tốc với cảm biến bụi
    for (int i = 0; i < SoMauCanDoc; i++) {
      digitalWrite(CHAN_BAT_DEN_HONG_NGOAI, LOW); 
      delayMicroseconds(280);        
      
      int GiaTriAnalog = analogRead(CHAN_DOC_TIN_HIEU_BUI); 
      
      digitalWrite(CHAN_BAT_DEN_HONG_NGOAI, HIGH); 
      delayMicroseconds(40);        
      delayMicroseconds(9680); // Đảm bảo đúng chu kỳ 10ms của Datasheet

      float DienApQuyDoi = GiaTriAnalog * (3.3 / 4096.0); 
      TongDienAp = TongDienAp + DienApQuyDoi; 
    }

    float DienApTrungBinh = TongDienAp / SoMauCanDoc; 
    
    // 07052026: Tịnh tiến đồ thị điện áp lên 0.6V để bù đắp điểm mù của thang đo 3.3V trên ESP32
    float DienApDaBuTru = DienApTrungBinh + 0.60; 
    float MatDoBui = 0.17 * DienApDaBuTru - 0.1; 
    float NongDoPm25 = MatDoBui * 1000.0;

    if (NongDoPm25 < 0) {
      NongDoPm25 = 0;
    }

    // Cập nhật an toàn vào bộ nhớ
    if (xSemaphoreTake(_KhoaDuLieu, portMAX_DELAY) == pdTRUE) {
      _DuLieuMoiTruong.DienApBui = DienApTrungBinh;
      _DuLieuMoiTruong.NongDoBuiPm25 = NongDoPm25;
      xSemaphoreGive(_KhoaDuLieu);
    }

    vTaskDelay(pdMS_TO_TICKS(2000)); // Cập nhật bụi 2 giây/lần
  }
}

// ==========================================
// TÁC VỤ 3: KẾT NỐI MẠNG & ĐẨY DỮ LIỆU FIREBASE
// ==========================================
void TacVuGiaoTiepFirebase(void *ThamSo) {
  for (;;) {
    // 07052026: Đẩy trễ xuống đầu vòng lặp để thay thế millis() trong phiên bản cũ
    vTaskDelay(pdMS_TO_TICKS(30000)); 

    unsigned long ThoiGianHienTai = LayThoiGianThuc();

    if (Firebase.ready() && ThoiGianHienTai > 0) {
      float NhietDoDeGui = 0;
      float DoAmDeGui = 0;
      float Pm25DeGui = 0;

      // Trích xuất dữ liệu một cách an toàn
      if (xSemaphoreTake(_KhoaDuLieu, portMAX_DELAY) == pdTRUE) {
        NhietDoDeGui = _DuLieuMoiTruong.NhietDo;
        DoAmDeGui = _DuLieuMoiTruong.DoAm;
        Pm25DeGui = _DuLieuMoiTruong.NongDoBuiPm25;
        xSemaphoreGive(_KhoaDuLieu);
      }

      Serial.println("\n--- ĐANG ĐẨY DỮ LIỆU LÊN FIREBASE ---");
      Serial.printf("Nhiệt độ: %.1f | PM2.5: %.1f\n", NhietDoDeGui, Pm25DeGui);

      // Gói dữ liệu 1: Ghi đè trạng thái hiện tại
      FirebaseJson GoiDuLieuHienTai;
      GoiDuLieuHienTai.set("temp", NhietDoDeGui);
      GoiDuLieuHienTai.set("humidity", DoAmDeGui);       
      GoiDuLieuHienTai.set("pm25", Pm25DeGui);
      GoiDuLieuHienTai.set("last_updated", ThoiGianHienTai);

      if (Firebase.RTDB.updateNode(&_DuLieuFirebase, "/current_data", &GoiDuLieuHienTai)) {
        Serial.println("Cập nhật current_data: THÀNH CÔNG!");
      }

      // Gói dữ liệu 2: Đẩy vào danh sách lịch sử
      FirebaseJson GoiDuLieuLichSu;
      GoiDuLieuLichSu.set("temp", NhietDoDeGui);
      GoiDuLieuLichSu.set("humidity", DoAmDeGui);       
      GoiDuLieuLichSu.set("pm25", Pm25DeGui);
      GoiDuLieuLichSu.set("timestamp", ThoiGianHienTai);

      if (Firebase.RTDB.pushJSON(&_DuLieuFirebase, "/history", &GoiDuLieuLichSu)) {
        Serial.println("Lưu trữ history: THÀNH CÔNG!");
      }
    }
  }
}

// ==========================================
// CÀI ĐẶT HỆ THỐNG
// ==========================================
void setup() {
  Serial.begin(115200);
  
  _CamBienDht.begin(); 
  pinMode(CHAN_BAT_DEN_HONG_NGOAI, OUTPUT);
  digitalWrite(CHAN_BAT_DEN_HONG_NGOAI, HIGH); 
  
  // Khởi tạo kết nối Wi-Fi
  WiFi.begin(TEN_MANG_WIFI, MAT_KHAU_WIFI);
  Serial.print("Đang cấu hình Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }
  Serial.println("\nĐã vào mạng!");

  configTime(0, 0, _MayChuNtp); 

  // Khởi tạo Firebase
  _CauHinhFirebase.api_key = KHOA_API_FIREBASE;
  _CauHinhFirebase.database_url = DUONG_DAN_CO_SO_DU_LIEU;
  Firebase.signUp(&_CauHinhFirebase, &_XacThucFirebase, "", "");
  Firebase.begin(&_CauHinhFirebase, &_XacThucFirebase);
  Firebase.reconnectWiFi(true);

  // Tạo Mutex để đồng bộ luồng
  _KhoaDuLieu = xSemaphoreCreateMutex();

  // Khởi chạy các Tác vụ (Tasks) vào các lõi CPU khác nhau
  // Task Đọc Bụi cần độ trễ thấp nhất -> Ưu tiên 3 (Cao nhất), gán vào Core 1 (Application)
  xTaskCreatePinnedToCore(TacVuDocCamBienBui, "KiemTraBui", 2048, NULL, 3, NULL, 1);
  
  // Task Đọc DHT11 -> Ưu tiên 1 (Thấp), gán vào Core 1 (Application)
  xTaskCreatePinnedToCore(TacVuDocNhietDoDoAm, "KiemTraNhietDo", 2048, NULL, 1, NULL, 1);
  
  // Task Mạng/Firebase -> Cần RAM nhiều nhất, Ưu tiên 2, gán vào Core 0 (Protocol/Network)
  xTaskCreatePinnedToCore(TacVuGiaoTiepFirebase, "DongBoDuLieu", 8192, NULL, 2, NULL, 0);
}


void loop() {
  vTaskDelete(NULL); 
}