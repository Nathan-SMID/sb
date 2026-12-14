const CAPITALES = {
  fr: "Paris", be: "Bruxelles", ch: "Berne", lu: "Luxembourg", ca: "Ottawa",
  us: "Washington", gb: "Londres", uk: "Londres", es: "Madrid", it: "Rome",
  de: "Berlin", pt: "Lisbonne", nl: "Amsterdam", at: "Vienne", pl: "Varsovie",
  se: "Stockholm", no: "Oslo", dk: "Copenhague", fi: "Helsinki", ie: "Dublin",
  ru: "Moscou", ua: "Kiev", tr: "Ankara", gr: "Athènes", ro: "Bucarest",
  cz: "Prague", hu: "Budapest", sk: "Bratislava", si: "Ljubljana", hr: "Zagreb",
  rs: "Belgrade", ba: "Sarajevo", bg: "Sofia", lt: "Vilnius", lv: "Riga", ee: "Tallinn",
  cn: "Pékin", jp: "Tokyo", kr: "Séoul", in: "New Delhi", id: "Jakarta",
  th: "Bangkok", vn: "Hanoï", ph: "Manille", my: "Kuala Lumpur", sg: "Singapour",
  au: "Canberra", nz: "Wellington", br: "Brasilia", ar: "Buenos Aires", cl: "Santiago",
  co: "Bogota", pe: "Lima", mx: "Mexico", cu: "La Havane", za: "Pretoria",
  eg: "Le Caire", ma: "Rabat", dz: "Alger", tn: "Tunis", ng: "Abuja",
  ke: "Nairobi", gh: "Accra", sn: "Dakar", ci: "Yamoussoukro", cm: "Yaoundé",
  sa: "Riyad", ae: "Abou Dabi", qa: "Doha", kw: "Koweït", ir: "Téhéran",
  il: "Jérusalem", jo: "Amman", lb: "Beyrouth", sy: "Damas", iq: "Bagdad",
  af: "Kaboul", pk: "Islamabad", bd: "Dhaka", lk: "Colombo", np: "Katmandou",
};

const NOMS = {
  france: "fr", belgique: "be", suisse: "ch", luxembourg: "lu", canada: "ca",
  "etats-unis": "us", "états-unis": "us", usa: "us", angleterre: "gb",
  royaumeuni: "gb", "royaume-uni": "gb", espagne: "es", italie: "it",
  allemagne: "de", portugal: "pt", paysbas: "nl", "pays-bas": "nl", autriche: "at",
  pologne: "pl", suede: "se", "suède": "se", norvege: "no", "norvège": "no",
  danemark: "dk", finlande: "fi", irlande: "ie", russie: "ru", ukraine: "ua",
  turquie: "tr", grece: "gr", "grèce": "gr", chine: "cn", japon: "jp",
  coree: "kr", "corée": "kr", inde: "in", indonesie: "id", "indonésie": "id",
  thailande: "th", "thaïlande": "th", vietnam: "vn", philippines: "ph",
  australie: "au", "nouvelle-zelande": "nz", bresil: "br", "brésil": "br",
  argentine: "ar", chili: "cl", colombie: "co", perou: "pe", "pérou": "pe",
  mexique: "mx", afriquedusud: "za", "afrique-du-sud": "za", egypte: "eg",
  maroc: "ma", algerie: "dz", "algérie": "dz", tunisie: "tn",
};

export default {
  name: "capitale",
  description: "Obtenir la capitale d'un pays",
  usage: "capitale <pays|code>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const raw = args.join(" ").trim().toLowerCase().replace(/[^a-zàâçéèêëîïôûùüÿæœ\-]/g, "");
    if (!raw) return message.channel.send("> Usage: `capitale <pays|code>`");
    const code = NOMS[raw] || (CAPITALES[raw] ? raw : null);
    if (!code) return message.channel.send("> Pays inconnu dans la table.");
    return message.channel.send(`> **${code.toUpperCase()}** — ${CAPITALES[code]}`);
  },
};
