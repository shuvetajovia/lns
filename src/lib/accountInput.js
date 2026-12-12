export function validateCustomerName(value) {
  const name = value.trim();
  if (!name) throw new Error('Enter your full name.');
  if (Array.from(name).length < 2 || Array.from(name).length > 100) {
    throw new Error('Use 2 to 100 characters for your name.');
  }
  if (!/\p{L}/u.test(name) || /[<>]/.test(name)) throw new Error('Enter a valid name.');
  return name;
}

export function normalizeEmail(value) {
  const email = value.trim().toLowerCase();
  const parts = email.split('@');
  const [local, domain] = parts;
  if (parts.length !== 2 || email.length > 254 || local.length > 64 ||
      !/^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i.test(local) ||
      !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(domain)) {
    throw new Error('Enter a valid email address.');
  }
  return email;
}

export function validateNewPassword(password) {
  if (!password.trim() || Array.from(password).length < 8) {
    throw new Error('Use at least 8 characters for your password.');
  }
  if (new TextEncoder().encode(password).length > 72) {
    throw new Error('Use a shorter password. The limit is 72 bytes.');
  }
}
