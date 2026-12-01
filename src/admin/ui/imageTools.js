// Имитация загрузки фото: файл уменьшается и сохраняется прямо в браузере (в реальной версии уйдёт на сервер)
export const MAX_FILE_MB = 12;

export async function fileToDataUrl(file, maxSide = 1400) {
  if (!file.type.startsWith('image/')) throw new Error('Выберите файл-картинку (jpg, png или webp)');
  if (file.size > MAX_FILE_MB * 1024 * 1024) throw new Error(`Файл слишком большой: до ${MAX_FILE_MB} МБ`);
  const bitmap = await createImageBitmap(file);
  const k = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82);
}
