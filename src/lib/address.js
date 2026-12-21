const DISTRICT_ALIASES = {
  kanniyakumari: 'kanyakumari',
  'the nilgiris': 'nilgiris',
  thiruvallur: 'tiruvallur',
  thiruvarur: 'tiruvarur',
  tuticorin: 'thoothukudi',
  villupuram: 'viluppuram'
};

export function canonicalDistrict(value) {
  const normalized = String(value || '').trim().toLowerCase();
  return DISTRICT_ALIASES[normalized] || normalized;
}

export function deliveryLocation(pincode, districts, pincodes) {
  const code = String(pincode || '').trim();
  const district = pincodes[code];
  const target = canonicalDistrict(district);
  const active = districts.find(value => canonicalDistrict(value) === target);
  if (!/^[0-9]{6}$/.test(code)) return { valid: false, district: '', message: 'Enter a valid 6-digit PIN code.' };
  if (!active) return { valid: false, district: '', message: 'Delivery is unavailable for this pincode. Please check with the store.' };
  return { valid: true, district: active, message: `Delivery available in ${active}.` };
}

export function validateAddress(address = {}, districts, pincodes) {
  if (!Object.values(address).some(value => String(value || '').trim())) return;
  if (Object.values(address).some(value => /[<>]/.test(String(value ?? '')))) {
    throw new Error('Enter your address without HTML tags.');
  }
  const result = deliveryLocation(address.pincode, districts, pincodes);
  if (!result.valid) throw new Error(result.message);
  if (canonicalDistrict(address.district) !== canonicalDistrict(result.district)) {
    throw new Error(`This PIN code belongs to ${result.district}. Please select the matching district.`);
  }
  if (!address.doorNo?.trim() || !address.street?.trim()) throw new Error('Enter your door / flat number and street.');
}
