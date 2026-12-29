(function (root) {
  const records = [
    {id:"newton-2", title:"Newton’un ikinci yasası", claim:"Net kuvvet, sabit kütleli cismin kütlesi ile ivmesinin çarpımıdır: F_net = m a. 1 N = 1 kg m/s².", section:"KampüsAI · Fizik / Hareket ve kuvvet · Newton II", url:"https://openstax.org/books/physics/pages/4-3-newtons-second-law-of-motion"},
    {id:"mole-ratio", title:"Kütleden madde miktarına", claim:"n = m / M. m gram, M gram/mol olduğunda n mol çıkar. Kütle ve madde miktarı negatif, molar kütle sıfır veya negatif olamaz.", section:"KampüsAI · Kimya / Mol kavramı · n=m/M", url:"https://openstax.org/books/chemistry-2e/pages/3-1-formula-mass-and-the-mole-concept"},
    {id:"si-units", title:"SI birimleri ve tanımlayıcı sabitler", claim:"c = 299792458 m/s; N_A = 6.02214076 × 10²³ mol⁻¹. Mutlak sıcaklık T(K) ≥ 0; kütle m ≥ 0. Celsius–Kelvin dönüşümünde T(K)=t(°C)+273.15.", section:"KampüsAI · Birimler / SI · sabitler ve dönüşümler", url:"https://www.bipm.org/en/measurement-units/si-defining-constants"}
  ];
  if (typeof module === "object" && module.exports) module.exports = records;
  else root.App.scienceReferences = records;
})(typeof window === "object" ? window : globalThis);
