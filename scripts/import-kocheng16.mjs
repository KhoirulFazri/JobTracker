import crypto from "node:crypto";
import { neon } from "@neondatabase/serverless";

const TARGET_EMAIL = "kocheng16@gmail.com";

const MONTHS = {
  Jan: "01",
  Feb: "02",
  Mar: "03",
  Apr: "04",
  May: "05",
  Jun: "06",
  Jul: "07",
  Aug: "08",
  Sep: "09",
  Oct: "10",
  Nov: "11",
  Dec: "12",
};

function sanitize(str) {
  return String(str || "")
    .replace(/[\u2013\u2014]/g, "-")
    .trim();
}

function parseExcelDate(raw) {
  const m = /^(\d{1,2})-([A-Za-z]{3})(\d{2})$/.exec(raw.trim());
  if (!m) {
    throw new Error(`Format tanggal tidak valid: ${raw}`);
  }
  const day = m[1].padStart(2, "0");
  const month = MONTHS[m[2]];
  const year = `20${m[3]}`;
  if (!month) {
    throw new Error(`Bulan tidak valid: ${m[2]}`);
  }
  return new Date(`${year}-${month}-${day}T05:00:00.000Z`);
}

function mapProgress(progress) {
  switch (progress.trim()) {
    case "Submitted":
      return { status: "applied", historyNote: null };
    case "Emailed Back":
      return { status: "screening", historyNote: "Emailed Back" };
    case "Assesment":
      return { status: "interview", historyNote: "Tahap Assessment" };
    case "Rejected":
      return { status: "rejected", historyNote: "Rejected" };
    case "Not Proceed":
      return { status: "rejected", historyNote: "Not Proceed" };
    default:
      return { status: "applied", historyNote: null };
  }
}

// [company, position, type, source, date, progress, reason]
const ROWS = [
  ["Paragon", "MT Corporate Data and Analytics", "MT", "Linkedin", "6-Jul26", "Rejected", ""],
  ["Chandra Asri Group", "Graduate Development Program Officer", "MT", "Linkedin", "7-Jul26", "Submitted", ""],
  ["PT Bank Mandiri (Persero), Tbk.", "Officer Development Program Bank Mandiri", "Fulltime", "Talentics", "7-Jul26", "Assesment", ""],
  ["PT Panasonic Gobel Energy Indonesia (PECGI)", "Data Scientist for Production Staff", "Fulltime", "Jobstreet", "9-Jul26", "Not Proceed", ""],
  ["PT ACCENTUATES", "Data Analyst", "Fulltime", "Jobstreet", "9-Jul26", "Submitted", ""],
  ["PT Password Solusi Sistem", "Data Analyst", "Fulltime", "Jobstreet", "9-Jul26", "Not Proceed", ""],
  ["Shopee Internasional Indonesia", "Data Analyst, Business Intelligence", "Fulltime", "Jobstreet", "9-Jul26", "Submitted", ""],
  ["SKM Telkom Pwt", "IT Staff", "Fulltime", "Friends", "9-Jul26", "Not Proceed", ""],
  ["Zurich Insurance", "IT Business Analyst", "Fulltime", "Linkedin", "10-Jul26", "Not Proceed", ""],
  ["CIMB Niaga", "Data Scientist", "Fulltime", "Linkedin", "10-Jul26", "Submitted", ""],
  ["Philip Morris International", "Data Analyst", "Fulltime", "Linkedin", "10-Jul26", "Rejected", ""],
  ["Lion Parcel", "Data Analyst (Marketing & Business Intelligence)", "Fulltime", "Jobstreet", "10-Jul26", "Submitted", ""],
  ["PT Macbramindo Harum Abadi", "Artificial Intelligence Engineer", "Fulltime", "Jobstreet", "10-Jul26", "Submitted", ""],
  ["EY", "Data Analytics Consultant (Junior & Senior)", "Fulltime", "Linkedin", "12-Jul26", "Submitted", ""],
  ["PT ANDIRA FINANCIAL INDONESIA", "Junior IT and AI Engineer", "Fulltime", "Jobstreet", "13-Jul26", "Submitted", ""],
  ["PT Chandra Asri Pacific Tbk", "Graduate Development Program Engineer", "MT", "Jobstreet", "13-Jul26", "Submitted", ""],
  ["Haskoning", "Junior Data Scientist", "Fulltime", "Linkedin", "13-Jul26", "Rejected", ""],
  ["PT Nusantara Sakti Group (JAKARTA)", "Data Analyst", "Fulltime", "Jobstreet", "14-Jul26", "Assesment", ""],
  ["PT LINKIT", "Data Analyst", "Fulltime", "Jobstreet", "14-Jul26", "Submitted", ""],
  ["PT HM Sampoerna Tbk.", "Data Analyst", "Fulltime", "Linkedin", "15-Jul26", "Not Proceed", ""],
  ["PT Jeje Harapan Transindo", "Business Intelligence Analyst", "Fulltime", "Jobstreet", "16-Jul26", "Submitted", ""],
  ["PT Villa Butik Development", "Marketing analyst", "Fulltime", "Jobstreet", "17-Jul26", "Not Proceed", ""],
  ["PT Amber Solusi Internasiona", "Fresh Graduate Business Analyst", "Fulltime", "Jobstreet", "18-Jul26", "Not Proceed", ""],
  ["Krom", "Data Scientist", "Fulltime", "Linkedin", "20-Jul26", "Submitted", ""],
  ["PT Panasonic Gobel Energy Indonesia (PECGI)", "Data Analyst for Production Staff (D3) (CODE : PROD DA)", "Fulltime", "Jobstreet", "21-Jul26", "Not Proceed", ""],
  ["TiketdotCom", "Data Science Intern", "Intern", "Jobstreet", "21-Jul26", "Submitted", ""],
  ["PT Higienis Indonesia", "Sales Data Analyst & Admin Support", "Fulltime", "Jobstreet", "21-Jul26", "Not Proceed", ""],
  ["TalentGo", "Data Annotator", "Contract", "Jobstreet", "23-Jul26", "Submitted", ""],
  ["PT Sepulsa Teknologi Indonesia (Jakarta)", "Data Scientist", "Fulltime", "Jobstreet", "23-Jul26", "Submitted", ""],
  ["PT Saueressig Engraving Indonesia", "DIGITAL ENGRAVING DATA OPERATOR", "Fulltime", "Jobstreet", "23-Jul26", "Submitted", ""],
  ["PT JET TRANSPORT SERVICES", "Data Analyst - Cost Management Logistik", "Fulltime", "Jobstreet", "27-Jul26", "Submitted", ""],
  ["PT Superior Prima Sukses Tbk", "Staff", "Fulltime", "Other", "27-Jul26", "Submitted", ""],
  ["Raja Sukses Propertindo", "Media Hunting Specialist", "Fulltime", "Other", "28-Jul26", "Not Proceed", ""],
  ["Keranjang Bali", "Operational Manager", "Fulltime", "Other", "28-Jul26", "Not Proceed", ""],
  ["Keranjang Bali", "HR Admin", "Fulltime", "Other", "28-Jul26", "Not Proceed", ""],
  ["PT Jalin Pembayaran Nusantara", "Data Analyst", "Fulltime", "Linkedin", "28-Jul26", "Submitted", ""],
  ["PT Nestle Indonesia", "Nestle Management Trainee - Corporate Affairs", "MT", "Glints", "28-Jul26", "Assesment", ""],
  ["FOOM LAB GLOBAL", "Data Analyst", "Fulltime", "Linkedin", "29-Jul26", "Not Proceed", ""],
  ["Indodana", "Junior Data Analyst - Fraud & Risk Platform", "Fulltime", "Linkedin", "29-Jul26", "Submitted", ""],
  ["Indodana", "Data Scientist - Risk Analytics & Modelling", "Fulltime", "Linkedin", "30-Jul26", "Submitted", ""],
  ["Nusantara Sakti Group, Semarang", "Data Analyst", "Fulltime", "Glints", "31-Jul26", "Submitted", ""],
  ["Nusantara Sakti Group, Surabaya", "Data Analyst", "Fulltime", "Glints", "31-Jul26", "Submitted", ""],
  ["PT Fan Integrasi Teknologi", "Data Analyst", "Fulltime", "Glints", "31-Jul26", "Rejected", ""],
  ["Gadai Sakti Jawa Tengah", "Data Center Analyst(Gadai)", "Fulltime", "Glints", "31-Jul26", "Assesment", ""],
  ["PT Raja Sukses Propertindo", "Performance Management", "Fulltime", "Other", "31-Jul26", "Submitted", ""],
  ["Redigma", "Marketing & Finance Data Analyst", "Fulltime", "Glints", "1-Aug26", "Submitted", ""],
  ["PT Bhinneka Sangkuriang Transport ( Bhisa.id )", "Data Analyst", "Fulltime", "Glints", "2-Aug26", "Submitted", ""],
  ["PT Tricada Intronik", "Data Intelegent Analyst", "Fulltime", "Glints", "2-Aug26", "Submitted", ""],
  ["PT Transkom Integrasi Mandiri", "DataAnalyst", "Fulltime", "Glints", "2-Aug26", "Submitted", ""],
  ["Nusantara Sakti Group", "Data Center Analyst (Gadai) - Cabang Surabaya", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["PT Astra International BMW Semarang", "Part man", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["J&T Cargo Indonesia (PT Global Yimi Cargo)", "Data Analyst", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["IYKRA (PT Pusat Inovasi Nusantara)", "Data Analyst", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["PT 360 Teknologi Indonesia", "IT Data Analyst", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["CV Anugerah Pratama", "Data Analyst", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["Terve Chocolate", "Data Analyst FnB", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["PT Abhimantra Sistem Solusindo", "GIS Analyst", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["PT Safepedia Global Teknologi", "Data Analyst", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["PT Solman Tekno Asia", "Data Talent Specialist / Data Creation", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["PT Neural Technologies Indonesia (Official)", "Data Scienstist", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["PT Oryx Services", "Data Analyst", "Fulltime", "Glints", "3-Aug26", "Submitted", "800rb sebulan coy"],
  ["Affiliator Staffinc - Alvin", "Data Analyst", "Contract", "Glints", "3-Aug26", "Submitted", ""],
  ["TobeTeam", "Data Control Analyst", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["CV Dinamika Artha Persada", "Infentory Data Analyst", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["PT Sigma Global Teknologi", "Data Analyst (Tableau/Power BI)", "Fulltime", "Glints", "3-Aug26", "Submitted", ""],
  ["Studia Academy Ltd", "Marketing Data Analyst Freelance", "Freelance", "Glints", "3-Aug26", "Submitted", "lolos"],
  ["BRI Finance", "Junior Staff Manajemen & Tata Kelola Data Teknologi Informasi", "Fulltime", "Talentics", "3-Aug26", "Submitted", ""],
  ["Tiket dot Com", "Business Intelligence Intern", "Intern", "Other", "3-Aug26", "Submitted", ""],
  ["Indodana", "Junior Data Scientist - Risk Analytics & Modelling", "Fulltime", "Linkedin", "4-Aug26", "Submitted", ""],
  ["Love, Bonito", "Data Analyst", "Fulltime", "Linkedin", "4-Aug26", "Submitted", ""],
  ["MIKALINDO BAKTI CEMERLANG", "DATA ANALIS SPG", "Fulltime", "Jobstreet", "5-Aug26", "Submitted", ""],
  ["PT. Wide Technologies Indonesia", "Junior IT Business Analyst", "Fulltime", "Jobstreet", "5-Aug26", "Submitted", ""],
  ["PT. Teknovasi Lintas Global Indonesia", "Junior Data Analytics", "Fulltime", "Linkedin", "5-Aug26", "Submitted", ""],
  ["BNI", "Officer Development Program (ODP) Global Analyst Program (GAP)", "MT", "Other", "5-Aug26", "Rejected", ""],
  ["Amartek", "System Analyst AI", "Fulltime", "Other", "6-Aug26", "Submitted", ""],
  ["Roketindo", "Business Intelligence Analyst", "Fulltime", "Linkedin", "7-Aug26", "Submitted", ""],
  ["PerusahaanJINISO.ID", "Data Analyst Operational Staff (E-commerce)", "Fulltime", "Jobstreet", "7-Aug26", "Submitted", "link: http://perusahaanjiniso.id"],
  ["PT. Cahaya Ayu Abadi", "Business Analyst", "Fulltime", "Jobstreet", "7-Aug26", "Submitted", ""],
  ["PT Asuransi Allianz Life Indonesia", "Data Analytic Outsource (12 months)", "Freelance", "Jobstreet", "7-Aug26", "Submitted", ""],
  ["PT Global Jet Express (Cabang Jakarta)", "Data Analyst Staff", "Fulltime", "Jobstreet", "8-Aug26", "Submitted", ""],
  ["Bank Indonesia", "PCPM", "MT", "Other", "9-Aug26", "Rejected", ""],
  ["PT Jatelindo Perkasa Abadi", "Junior Database Administrator", "Fulltime", "Glints", "9-Aug26", "Submitted", "4jt/bulan, bonus ++"],
  ["Mastermedia", "Account Manager (AM)", "Fulltime", "Other", "9-Aug26", "Submitted", ""],
  ["PT Bhinneka Sangkuriang Transport ( Bhisa.id )", "Data Analyst", "Fulltime", "Glints", "10-Aug26", "Submitted", ""],
  ["PT Toyota Motor Manufacturing Indonesia", "Toyota Internship Program", "Intern", "Linkedin", "11-Aug26", "Submitted", ""],
  ["Jujal Emas INdonesia", "Data Analyst Staf", "Fulltime", "Jobstreet", "11-Aug26", "Submitted", ""],
  ["PT Superior Porcelain Sukses", "Staff Data Analyst", "Fulltime", "Jobstreet", "11-Aug26", "Submitted", ""],
  ["SCG", "Data Analyst Production", "Fulltime", "Jobstreet", "12-Aug26", "Submitted", ""],
  ["PT Sinar Mitra Sepadan Finance", "Xtra Support & Data Analyst Staff", "Fulltime", "Jobstreet", "12-Aug26", "Submitted", "4 bulan, lanjut kalo oke"],
  ["PT Atlas Internasional Indonesia", "Data Analyst", "Fulltime", "Jobstreet", "12-Aug26", "Submitted", "udah"],
  ["PT Bumitama Gunajaya Agro", "Agronomy Data Analyst", "Fulltime", "Jobstreet", "13-Aug26", "Submitted", "udah"],
  ["Kompas Gramedia", "Data Analyst", "Fulltime", "Jobstreet", "14-Aug26", "Submitted", ""],
  ["BUDI UTAMA", "Data Quality", "Fulltime", "Jobstreet", "14-Aug26", "Submitted", ""],
  ["PT Trinusa Travelindo", "Data Scientist", "Fulltime", "Jobstreet", "14-Aug26", "Submitted", ""],
  ["PT Aion Indomobil Distribution Indonesia", "Parts Analyst Sr. Staff", "Fulltime", "Jobstreet", "17-Aug26", "Submitted", "belom ada feedback"],
  ["PT. Arta Boga Cemerlang", "Data Analyst Staff", "Fulltime", "Other", "18-Aug26", "Submitted", ""],
  ["PT PRIMA RAYA SOLUSINDO Cab. Bali", "Asisten Olah Data", "Fulltime", "Glints", "20-Aug26", "Submitted", ""],
  ["Leancore Consulting", "Statistical Analyst", "Fulltime", "Glints", "20-Aug26", "Submitted", ""],
  ["temposcangroup", "SAP PP FUNCTIONAL STAFF", "Fulltime", "Linkedin", "22-Aug26", "Submitted", ""],
  ["PT Mega Niaga Sejahtera", "Data Analyst for Sales Business Improvement", "Fulltime", "Jobstreet", "24-Aug26", "Submitted", ""],
  ["PT Phillip Sekuritas Indonesia", "AI Engineer", "Fulltime", "Jobstreet", "26-Aug26", "Submitted", "Deadline:11/6/2024"],
  ["PT Young Indonesia Pratama", "AI Transformation & Solutions", "Fulltime", "Jobstreet", "27-Aug26", "Submitted", ""],
  ["PT. Sustainable Solutions Indonesia", "Environmental Data Analyst", "Fulltime", "Jobstreet", "31-Aug26", "Submitted", ""],
  ["PT Vertex Nexlink Solusi", "Data Scientist", "Fulltime", "Glints", "31-Aug26", "Submitted", ""],
  ["PT Colorpak Indonesia, Tbk", "Manufacturing Data Analyst", "Fulltime", "Jobstreet", "1-Sep26", "Submitted", ""],
  ["Putra Perkasa Abadi", "IT APPLICATION/SOFTWARE DEV ASSOCIATE", "Fulltime", "Other", "2-Sep26", "Submitted", ""],
  ["PT Mindo Small Business Solutions", "Data Quality Specialist", "Fulltime", "Jobstreet", "3-Sep26", "Submitted", ""],
  ["PT SPEND GROUP INTERNASIONAL", "Data Analis", "Fulltime", "Glints", "4-Sep26", "Submitted", ""],
  ["MitraBaktiUT", "IT SUPPORT", "Fulltime", "Other", "7-Sep26", "Submitted", ""],
  ["PT JALA AKUAKULTUR LESTARI ALAMKU", "Data Analyst Intern", "Intern", "Jobstreet", "8-Sep26", "Assesment", ""],
  ["PT Astra Graphia Information Technology (AGIT)", "Data Engineer", "Fulltime", "Jobstreet", "9-Sep26", "Submitted", ""],
  ["Soedarpo Informatika", "IT Business Analyst Specialist", "Fulltime", "Jobstreet", "12-Oct26", "Submitted", ""],
  ["PT Asuransi Central Asia", "IT Business Analyst", "Fulltime", "Jobstreet", "12-Oct26", "Submitted", ""],
  ["Kyou", "Tech Engineer", "Fulltime", "Other", "21-Oct26", "Submitted", ""],
  ["Steradian Data Optima", "Business Analyst - IT Planning, Governance & Project Delivery", "Fulltime", "Jobstreet", "11-Nov26", "Submitted", ""],
  ["Bigetron by Vitality", "WhatsApp Moderator Bigetron Troopers", "Fulltime", "Other", "11-Nov26", "Submitted", ""],
  ["PT. Infomedia Nusantara", "Engineer - Data Perusahaan Telekomunikasi - Jakarta", "Fulltime", "Other", "11-Nov26", "Submitted", ""],
  ["PT PESONNA OPTIMA JASA", "IT Junior Project Manager & Admin Project", "Fulltime", "Jobstreet", "16-Nov26", "Submitted", ""],
  ["PT SMART,Tbk", "Operational Support Analyst", "Fulltime", "Jobstreet", "18-Nov26", "Submitted", ""],
  ["PT Foom Lab Global", "Business Process & AI Solutions Analyst", "Fulltime", "Jobstreet", "21-Dec26", "Submitted", ""],
  ["PT Akhdani Reka Solusi", "IT Business Analyst", "Fulltime", "Other", "21-Dec26", "Emailed Back", ""],
  ["PT. Topindo Atlas Asia (Oil TOP1)", "Digital Analytics Staf", "Fulltime", "Jobstreet", "22-Dec26", "Submitted", ""],
  ["PT Pesta Pora Abadi", "DATA ANALYST OFFICER", "Fulltime", "Jobstreet", "28-Dec26", "Submitted", ""],
];

async function main() {
  const dbUrl = (
    process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || ""
  ).trim();

  if (
    !dbUrl ||
    dbUrl.includes("ep-example.") ||
    (!dbUrl.startsWith("postgres://") && !dbUrl.startsWith("postgresql://"))
  ) {
    console.log("[import-kocheng16] DATABASE_URL tidak tersedia, melewati impor.");
    return;
  }

  const sql = neon(dbUrl);

  const countRes = await sql`SELECT count(*)::int AS total FROM "user"`;
  const users = await sql`
    SELECT id, email FROM "user"
    WHERE lower(email) = ${TARGET_EMAIL.toLowerCase()}
    LIMIT 1
  `;

  if (users.length === 0) {
    console.log(
      `[import-kocheng16] Akun ${TARGET_EMAIL} belum terdaftar (total akun di DB: ${countRes[0]?.total ?? 0}).`
    );
    return;
  }

  const userId = users[0].id;
  const existing = await sql`
    SELECT company_name, position, applied_at
    FROM applications
    WHERE user_id = ${userId}
  `;

  const existingKeys = new Set(
    existing.map((r) => {
      const datePart = r.applied_at
        ? new Date(r.applied_at).toISOString().slice(0, 10)
        : "";
      return `${r.company_name}|${r.position}|${datePart}`;
    })
  );

  let inserted = 0;
  let skipped = 0;

  for (const row of ROWS) {
    const companyName = sanitize(row[0]);
    const position = sanitize(row[1]);
    const jobType = sanitize(row[2]);
    const source = sanitize(row[3]) || null;
    const appliedAt = parseExcelDate(row[4]);
    const progressRaw = sanitize(row[5]);
    const reasonRaw = sanitize(row[6]);

    const key = `${companyName}|${position}|${appliedAt.toISOString().slice(0, 10)}`;
    if (existingKeys.has(key)) {
      skipped += 1;
      continue;
    }

    const { status, historyNote } = mapProgress(progressRaw);
    let jobUrl = null;
    const noteParts = [];
    if (jobType) noteParts.push(`Tipe: ${jobType}`);
    if (progressRaw === "Assesment") noteParts.push("Progress awal: Assessment");
    if (progressRaw === "Not Proceed") noteParts.push("Progress awal: Not Proceed");
    if (reasonRaw) {
      const urlMatch = reasonRaw.match(/https?:\/\/\S+/i);
      if (urlMatch) {
        jobUrl = urlMatch[0];
        const remainder = reasonRaw.replace(/link:\s*/i, "").replace(urlMatch[0], "").trim();
        if (remainder) noteParts.push(remainder);
      } else {
        noteParts.push(reasonRaw);
      }
    }
    const notes = noteParts.length > 0 ? noteParts.join(" | ") : null;

    const appId = crypto.randomUUID();
    await sql`
      INSERT INTO applications (
        id, user_id, company_name, position, status, work_mode,
        job_url, source, currency, notes, applied_at, last_activity_at,
        created_at, updated_at
      ) VALUES (
        ${appId}, ${userId}, ${companyName}, ${position}, ${status}, 'hybrid',
        ${jobUrl}, ${source}, 'IDR', ${notes}, ${appliedAt}, ${appliedAt},
        ${appliedAt}, ${appliedAt}
      )
    `;

    await sql`
      INSERT INTO application_status_history (
        id, application_id, user_id, from_status, to_status, note, changed_at
      ) VALUES (
        ${crypto.randomUUID()}, ${appId}, ${userId}, NULL, 'applied', 'Impor dari Excel Tracker', ${appliedAt}
      )
    `;

    if (status !== "applied") {
      const changedAt = new Date(appliedAt.getTime() + 60 * 1000);
      await sql`
        INSERT INTO application_status_history (
          id, application_id, user_id, from_status, to_status, note, changed_at
        ) VALUES (
          ${crypto.randomUUID()}, ${appId}, ${userId}, 'applied', ${status}, ${historyNote}, ${changedAt}
        )
      `;
    }

    existingKeys.add(key);
    inserted += 1;
  }

  console.log(
    `[import-kocheng16] Selesai untuk ${TARGET_EMAIL}: ${inserted} lamaran ditambahkan, ${skipped} dilewati (duplikat).`
  );
}

main().catch((err) => {
  console.error("[import-kocheng16] Gagal:", err);
  process.exit(1);
});
