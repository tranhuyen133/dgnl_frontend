const SKU_PATTERN = /^[A-Z]{3}-\d{4}$/;

export function validateProduct(form) {
  const errors = {};

  const name = form.name.trim();
  if (!name) errors.name = 'Vui lòng nhập tên sản phẩm';
  else if (name.length < 3 || name.length > 100) errors.name = 'Tên phải từ 3 đến 100 ký tự';

  const sku = form.sku.trim();
  if (!sku) errors.sku = 'Vui lòng nhập SKU';
  else if (!SKU_PATTERN.test(sku)) errors.sku = 'SKU phải có dạng ABC-1234 (3 chữ in hoa, gạch ngang, 4 chữ số)';

  if (!form.category) errors.category = 'Vui lòng chọn danh mục';

  const price = form.price.trim();
  if (!price) errors.price = 'Vui lòng nhập giá';
  else if (!(Number.isFinite(Number(price)) && Number(price) > 0)) errors.price = 'Giá phải là số lớn hơn 0';

  // Tồn kho không bắt buộc: để trống thì tính là 0
  const stock = form.stock.trim();
  if (stock && !(Number.isInteger(Number(stock)) && Number(stock) >= 0)) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  return errors;
}

export function toPayload(form) {
  return {
    name: form.name.trim(),
    sku: form.sku.trim(),
    category: form.category,
    price: Number(form.price),
    stock: form.stock.trim() === '' ? 0 : Number(form.stock),
    status: form.status,
  };
}
