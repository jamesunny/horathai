// 도시 목록 — 출생지의 위도·경도·시간대(역사적 DST 포함 IANA tz).
// 목록에 없으면 가까운 도시를 고르면 됩니다. 도시 거리 차이는 차트에 거의 영향을 주지 않습니다.
export const CITIES = [
  // 한국 19개 대표 도시
  { id: 'seoul', ko: '서울', en: 'Seoul', country: '대한민국', lat: 37.5665, lon: 126.9780, tz: 'Asia/Seoul' },
  { id: 'busan', ko: '부산', en: 'Busan', country: '대한민국', lat: 35.1796, lon: 129.0756, tz: 'Asia/Seoul' },
  { id: 'incheon', ko: '인천', en: 'Incheon', country: '대한민국', lat: 37.4563, lon: 126.7052, tz: 'Asia/Seoul' },
  { id: 'daegu', ko: '대구', en: 'Daegu', country: '대한민국', lat: 35.8714, lon: 128.6014, tz: 'Asia/Seoul' },
  { id: 'daejeon', ko: '대전', en: 'Daejeon', country: '대한민국', lat: 36.3504, lon: 127.3845, tz: 'Asia/Seoul' },
  { id: 'gwangju', ko: '광주', en: 'Gwangju', country: '대한민국', lat: 35.1595, lon: 126.8526, tz: 'Asia/Seoul' },
  { id: 'ulsan', ko: '울산', en: 'Ulsan', country: '대한민국', lat: 35.5384, lon: 129.3114, tz: 'Asia/Seoul' },
  { id: 'sejong', ko: '세종', en: 'Sejong', country: '대한민국', lat: 36.4800, lon: 127.2890, tz: 'Asia/Seoul' },
  { id: 'suwon', ko: '수원', en: 'Suwon', country: '대한민국', lat: 37.2636, lon: 127.0286, tz: 'Asia/Seoul' },
  { id: 'chuncheon', ko: '춘천', en: 'Chuncheon', country: '대한민국', lat: 37.8813, lon: 127.7300, tz: 'Asia/Seoul' },
  { id: 'gangneung', ko: '강릉', en: 'Gangneung', country: '대한민국', lat: 37.7519, lon: 128.8761, tz: 'Asia/Seoul' },
  { id: 'cheongju', ko: '청주', en: 'Cheongju', country: '대한민국', lat: 36.6424, lon: 127.4890, tz: 'Asia/Seoul' },
  { id: 'jeonju', ko: '전주', en: 'Jeonju', country: '대한민국', lat: 35.8242, lon: 127.1480, tz: 'Asia/Seoul' },
  { id: 'mokpo', ko: '목포', en: 'Mokpo', country: '대한민국', lat: 34.8118, lon: 126.3922, tz: 'Asia/Seoul' },
  { id: 'pohang', ko: '포항', en: 'Pohang', country: '대한민국', lat: 36.0190, lon: 129.3435, tz: 'Asia/Seoul' },
  { id: 'jeju', ko: '제주', en: 'Jeju', country: '대한민국', lat: 33.4996, lon: 126.5312, tz: 'Asia/Seoul' },
  { id: 'changwon', ko: '창원', en: 'Changwon', country: '대한민국', lat: 35.2280, lon: 128.6811, tz: 'Asia/Seoul' },
  { id: 'cheonan', ko: '천안', en: 'Cheonan', country: '대한민국', lat: 36.8151, lon: 127.1139, tz: 'Asia/Seoul' },
  { id: 'yeosu', ko: '여수', en: 'Yeosu', country: '대한민국', lat: 34.7604, lon: 127.6622, tz: 'Asia/Seoul' },

  // 태국·동남아
  { id: 'bangkok', ko: '방콕', en: 'Bangkok', country: '태국', lat: 13.7563, lon: 100.5018, tz: 'Asia/Bangkok' },
  { id: 'chiangmai', ko: '치앙마이', en: 'Chiang Mai', country: '태국', lat: 18.7883, lon: 98.9853, tz: 'Asia/Bangkok' },
  { id: 'phuket', ko: '푸껫', en: 'Phuket', country: '태국', lat: 7.8804, lon: 98.3923, tz: 'Asia/Bangkok' },
  { id: 'pattaya', ko: '파타야', en: 'Pattaya', country: '태국', lat: 12.9236, lon: 100.8825, tz: 'Asia/Bangkok' },
  { id: 'hanoi', ko: '하노이', en: 'Hanoi', country: '베트남', lat: 21.0278, lon: 105.8342, tz: 'Asia/Ho_Chi_Minh' },
  { id: 'hochiminh', ko: '호찌민', en: 'Ho Chi Minh', country: '베트남', lat: 10.8231, lon: 106.6297, tz: 'Asia/Ho_Chi_Minh' },
  { id: 'danang', ko: '다낭', en: 'Da Nang', country: '베트남', lat: 16.0544, lon: 108.2022, tz: 'Asia/Ho_Chi_Minh' },
  { id: 'yangon', ko: '양곤', en: 'Yangon', country: '미얀마', lat: 16.8409, lon: 96.1735, tz: 'Asia/Yangon' },
  { id: 'mandalay', ko: '만달레이', en: 'Mandalay', country: '미얀마', lat: 21.9588, lon: 96.0891, tz: 'Asia/Yangon' },
  { id: 'manila', ko: '마닐라', en: 'Manila', country: '필리핀', lat: 14.5995, lon: 120.9842, tz: 'Asia/Manila' },
  { id: 'singapore', ko: '싱가포르', en: 'Singapore', country: '싱가포르', lat: 1.3521, lon: 103.8198, tz: 'Asia/Singapore' },
  { id: 'kualalumpur', ko: '쿠알라룸푸르', en: 'Kuala Lumpur', country: '말레이시아', lat: 3.1390, lon: 101.6869, tz: 'Asia/Kuala_Lumpur' },
  { id: 'jakarta', ko: '자카르타', en: 'Jakarta', country: '인도네시아', lat: -6.2088, lon: 106.8456, tz: 'Asia/Jakarta' },
  { id: 'denpasar', ko: '발리(덴파사르)', en: 'Denpasar', country: '인도네시아', lat: -8.6500, lon: 115.2167, tz: 'Asia/Makassar' },

  // 동아시아
  { id: 'tokyo', ko: '도쿄', en: 'Tokyo', country: '일본', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo' },
  { id: 'osaka', ko: '오사카', en: 'Osaka', country: '일본', lat: 34.6937, lon: 135.5023, tz: 'Asia/Tokyo' },
  { id: 'fukuoka', ko: '후쿠오카', en: 'Fukuoka', country: '일본', lat: 33.5904, lon: 130.4017, tz: 'Asia/Tokyo' },
  { id: 'sapporo', ko: '삿포로', en: 'Sapporo', country: '일본', lat: 43.0618, lon: 141.3545, tz: 'Asia/Tokyo' },
  { id: 'beijing', ko: '베이징', en: 'Beijing', country: '중국', lat: 39.9042, lon: 116.4074, tz: 'Asia/Shanghai' },
  { id: 'shanghai', ko: '상하이', en: 'Shanghai', country: '중국', lat: 31.2304, lon: 121.4737, tz: 'Asia/Shanghai' },
  { id: 'hongkong', ko: '홍콩', en: 'Hong Kong', country: '홍콩', lat: 22.3193, lon: 114.1694, tz: 'Asia/Hong_Kong' },
  { id: 'taipei', ko: '타이베이', en: 'Taipei', country: '대만', lat: 25.0330, lon: 121.5654, tz: 'Asia/Taipei' },
  { id: 'ulaanbaatar', ko: '울란바토르', en: 'Ulaanbaatar', country: '몽골', lat: 47.8864, lon: 106.9057, tz: 'Asia/Ulaanbaatar' },

  // 아시아 기타·중동
  { id: 'newdelhi', ko: '뉴델리', en: 'New Delhi', country: '인도', lat: 28.6139, lon: 77.2090, tz: 'Asia/Kolkata' },
  { id: 'mumbai', ko: '뭄바이', en: 'Mumbai', country: '인도', lat: 19.0760, lon: 72.8777, tz: 'Asia/Kolkata' },
  { id: 'dhaka', ko: '다카', en: 'Dhaka', country: '방글라데시', lat: 23.8103, lon: 90.4125, tz: 'Asia/Dhaka' },
  { id: 'colombo', ko: '콜롬보', en: 'Colombo', country: '스리랑카', lat: 6.9271, lon: 79.8612, tz: 'Asia/Colombo' },
  { id: 'kathmandu', ko: '카트만두', en: 'Kathmandu', country: '네팔', lat: 27.7172, lon: 85.3240, tz: 'Asia/Kathmandu' },
  { id: 'dubai', ko: '두바이', en: 'Dubai', country: '아랍에미리트', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai' },
  { id: 'riyadh', ko: '리야드', en: 'Riyadh', country: '사우디아라비아', lat: 24.7136, lon: 46.6753, tz: 'Asia/Riyadh' },
  { id: 'telaviv', ko: '텔아비브', en: 'Tel Aviv', country: '이스라엘', lat: 32.0853, lon: 34.7818, tz: 'Asia/Jerusalem' },
  { id: 'istanbul', ko: '이스탄불', en: 'Istanbul', country: '튀르키예', lat: 41.0082, lon: 28.9784, tz: 'Europe/Istanbul' },
  { id: 'almaty', ko: '알마티', en: 'Almaty', country: '카자흐스탄', lat: 43.2220, lon: 76.8512, tz: 'Asia/Almaty' },
  { id: 'tashkent', ko: '타슈켄트', en: 'Tashkent', country: '우즈베키스탄', lat: 41.2995, lon: 69.2401, tz: 'Asia/Tashkent' },

  // 유럽
  { id: 'london', ko: '런던', en: 'London', country: '영국', lat: 51.5074, lon: -0.1278, tz: 'Europe/London' },
  { id: 'paris', ko: '파리', en: 'Paris', country: '프랑스', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' },
  { id: 'berlin', ko: '베를린', en: 'Berlin', country: '독일', lat: 52.5200, lon: 13.4050, tz: 'Europe/Berlin' },
  { id: 'rome', ko: '로마', en: 'Rome', country: '이탈리아', lat: 41.9028, lon: 12.4964, tz: 'Europe/Rome' },
  { id: 'madrid', ko: '마드리드', en: 'Madrid', country: '스페인', lat: 40.4168, lon: -3.7038, tz: 'Europe/Madrid' },
  { id: 'amsterdam', ko: '암스테르담', en: 'Amsterdam', country: '네덜란드', lat: 52.3676, lon: 4.9041, tz: 'Europe/Amsterdam' },
  { id: 'moscow', ko: '모스크바', en: 'Moscow', country: '러시아', lat: 55.7558, lon: 37.6173, tz: 'Europe/Moscow' },

  // 아메리카
  { id: 'newyork', ko: '뉴욕', en: 'New York', country: '미국', lat: 40.7128, lon: -74.0060, tz: 'America/New_York' },
  { id: 'losangeles', ko: '로스앤젤레스', en: 'Los Angeles', country: '미국', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles' },
  { id: 'sanfrancisco', ko: '샌프란시스코', en: 'San Francisco', country: '미국', lat: 37.7749, lon: -122.4194, tz: 'America/Los_Angeles' },
  { id: 'chicago', ko: '시카고', en: 'Chicago', country: '미국', lat: 41.8781, lon: -87.6298, tz: 'America/Chicago' },
  { id: 'honolulu', ko: '호놀룰루', en: 'Honolulu', country: '미국', lat: 21.3069, lon: -157.8583, tz: 'Pacific/Honolulu' },
  { id: 'toronto', ko: '토론토', en: 'Toronto', country: '캐나다', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto' },
  { id: 'vancouver', ko: '밴쿠버', en: 'Vancouver', country: '캐나다', lat: 49.2827, lon: -123.1207, tz: 'America/Vancouver' },
  { id: 'mexicocity', ko: '멕시코시티', en: 'Mexico City', country: '멕시코', lat: 19.4326, lon: -99.1332, tz: 'America/Mexico_City' },
  { id: 'saopaulo', ko: '상파울루', en: 'Sao Paulo', country: '브라질', lat: -23.5505, lon: -46.6333, tz: 'America/Sao_Paulo' },
  { id: 'buenosaires', ko: '부에노스아이레스', en: 'Buenos Aires', country: '아르헨티나', lat: -34.6037, lon: -58.3816, tz: 'America/Argentina/Buenos_Aires' },

  // 오세아니아·아프리카
  { id: 'sydney', ko: '시드니', en: 'Sydney', country: '호주', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney' },
  { id: 'melbourne', ko: '멜버른', en: 'Melbourne', country: '호주', lat: -37.8136, lon: 144.9631, tz: 'Australia/Melbourne' },
  { id: 'auckland', ko: '오클랜드', en: 'Auckland', country: '뉴질랜드', lat: -36.8485, lon: 174.7633, tz: 'Pacific/Auckland' },
  { id: 'cairo', ko: '카이로', en: 'Cairo', country: '이집트', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo' },
  { id: 'johannesburg', ko: '요하네스버그', en: 'Johannesburg', country: '남아프리카공화국', lat: -26.2041, lon: 28.0473, tz: 'Africa/Johannesburg' },
  { id: 'nairobi', ko: '나이로비', en: 'Nairobi', country: '케냐', lat: -1.2921, lon: 36.8219, tz: 'Africa/Nairobi' },
];

export const DEFAULT_CITY_ID = 'seoul';
export function findCity(id) { return CITIES.find((c) => c.id === id) || CITIES[0]; }
export function searchCities(q) {
  const s = (q || '').trim().toLowerCase();
  if (!s) return CITIES;
  return CITIES.filter((c) => c.ko.includes(s) || c.en.toLowerCase().includes(s) || c.country.includes(s));
}
