export const formatTimestamp = (timestamp) => {
  if (!timestamp) return '--:--';
  
  // Firebase timestamp thường ở dạng giây (10 số). JS dùng mili-giây nên nhân với 1000
  const isSeconds = String(timestamp).length <= 10;
  const date = new Date(isSeconds ? timestamp * 1000 : Number(timestamp));

  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');

  return `${hours}:${minutes}`;
};