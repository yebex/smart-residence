export function isValidNIK(nik = '') {
  return /^\d{16}$/.test(String(nik).trim());
}

export function isValidPhone(phone = '') {
  return /^(\+62|62|0)8\d{7,11}$/.test(String(phone).trim());
}

export function normalizePlate(plate = '') {
  return String(plate).toUpperCase().replace(/\s+/g, '');
}