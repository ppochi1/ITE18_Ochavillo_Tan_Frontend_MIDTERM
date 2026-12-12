export const isValidEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim())
export const isValidPhone = value => !value || /^09\d{2} \d{3} \d{4}$/.test(String(value).trim())
export const isValidLicense = value => /^REB-\d{5}$/.test(String(value || '').trim())
