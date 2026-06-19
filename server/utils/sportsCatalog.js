/**
 * Sports supplements — accessories only (bat, badminton, ball, gym, etc.)
 * Used when DummyJSON pool is not enough to reach 50+.
 */

const expand = (items, startLock) =>
  items.map(([name, keywords, brand, price], i) => ({
    name,
    keywords,
    brand,
    price,
    lock: startLock + i,
  }));

const accessories = [
  ['SG Kashmir Willow Cricket Bat', 'cricket,bat', 'SG', 1499],
  ['Yonex GR 303 Badminton Racquet', 'badminton,racket', 'Yonex', 899],
  ['Nivia Storm Football Size 5', 'football,sport', 'Nivia', 499],
  ['Strauss Yoga Mat 6mm', 'yoga,mat', 'Strauss', 499],
  ['Nivia Hex Dumbbell 5 Kg Pair', 'dumbbell,gym', 'Nivia', 899],
  ['Cosco Volleyball Size 4', 'volleyball,sport', 'Cosco', 449],
  ['DSC Cricket Batting Gloves', 'cricket,gloves', 'DSC', 449],
  ['Yonex Mavis 350 Shuttlecock 6 Pcs', 'badminton,shuttlecock', 'Yonex', 449],
  ['Nivia Skipping Rope', 'skipping,rope', 'Nivia', 199],
  ['Strauss Resistance Tube Set', 'resistance,band', 'Strauss', 399],
  ['PMG Popular Willow Cricket Bat', 'cricket,bat', 'PMG', 799],
  ['Li-Ning Badminton Racquet', 'badminton,racket', 'Li-Ning', 1299],
  ['Adidas Football Size 5', 'football,sport', 'Adidas', 899],
  ['Strauss Cycling Helmet', 'cycling,helmet', 'Strauss', 899],
  ['Nivia Basketball Size 7', 'basketball,sport', 'Nivia', 699],
  ['SG Cricket Batting Pads', 'cricket,pads', 'SG', 899],
  ['Vector X Badminton Kit', 'badminton,kit', 'Vector X', 1499],
  ['Nivia Swimming Goggles', 'swimming,goggles', 'Nivia', 349],
  ['Strauss Table Tennis Bat Pair', 'tabletennis,bat', 'Strauss', 549],
  ['Cosco Tennis Ball Pack 3', 'tennis,ball', 'Nivia', 299],
  ['DSC Cricket Helmet Grill', 'cricket,helmet', 'DSC', 1299],
  ['Nivia Gym Gloves', 'gym,gloves', 'Nivia', 449],
  ['Strauss Boxing Gloves 12oz', 'boxing,gloves', 'Strauss', 1299],
  ['Nivia Football Pump', 'football,pump', 'Nivia', 199],
  ['SG Cricket Thigh Guard', 'cricket,guard', 'SG', 549],
  ['Yonex Badminton Racquet Cover', 'badminton,cover', 'Yonex', 199],
  ['Strauss Ab Roller Wheel', 'ab,roller,gym', 'Strauss', 349],
  ['Nivia Archery Bow Beginner', 'archery,bow', 'Nivia', 2499],
  ['Cosco Badminton Net', 'badminton,net', 'Cosco', 799],
  ['Strauss Push Up Bar Pair', 'pushup,bar,gym', 'Strauss', 299],
];

export const SPORTS_CATALOG = expand(accessories, 6000);
