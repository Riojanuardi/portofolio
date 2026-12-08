const LANGUAGE_STORAGE_KEY = "rio-portfolio-language";
const SCROLL_STORAGE_KEY = "rio-portfolio-language-scroll";
const translationPairs = [
    ["Lewati ke konten utama", "Skip to main content"],
    ["Buka navigasi", "Open navigation"],
    ["Tutup navigasi", "Close navigation"],
    ["MULAI DENGAN BRIEF SINGKAT", "START WITH A SHORT BRIEF"],
    ["Susun pesan konsultasi", "Prepare an inquiry"],
    ["Isi beberapa detail, periksa drafnya, lalu pilih WhatsApp atau email. Pesan tidak dikirim otomatis.", "Add a few details, review the draft, then choose WhatsApp or email. Nothing is sent automatically."],
    ["Nama", "Name"],
    ["(opsional)", "(optional)"],
    ["Nama yang ingin saya gunakan", "Name you would like me to use"],
    ["Layanan yang ingin dibahas", "Service to discuss"],
    ["Pilih jenis layanan", "Choose a service"],
    ["Dukungan IT & troubleshooting", "IT support & troubleshooting"],
    ["Belum yakin / lainnya", "Not sure / other"],
    ["Ceritakan kebutuhan atau kendala", "Describe your need or issue"],
    ["Jelaskan kondisi, hasil yang diharapkan, dan informasi yang relevan—tanpa data rahasia.", "Describe the situation, expected outcome, and relevant details—without sharing secrets."],
    ["Target waktu", "Target timing"],
    ["Belum ditentukan", "Not decided yet"],
    ["Dalam 1–2 minggu", "Within 1–2 weeks"],
    ["Ada tanggal target tertentu", "I have a target date"],
    ["Lanjutkan melalui", "Continue via"],
    ["Buat draf pesan", "Create message draft"],
    ["Draf hanya dibuat di browser ini. Tidak ada data yang disimpan; jangan masukkan kata sandi, OTP, API key, atau konfigurasi rahasia.", "The draft is created in this browser only. No data is stored; do not include passwords, one-time codes, API keys, or sensitive configuration."],
    ["PRATINJAU PESAN", "MESSAGE PREVIEW"],
    ["Lanjutkan", "Continue"],
    ["Lanjutkan ke WhatsApp", "Continue to WhatsApp"],
    ["Buka draf email", "Open email draft"],
    ["Siap membahas kebutuhan Anda?", "Ready to discuss your needs?"],
    ["Susun brief konsultasi", "Prepare an inquiry"],
    ["Tautan WhatsApp belum valid. Pilih email atau hubungi lewat tombol WhatsApp di atas.", "The WhatsApp link is invalid. Choose email or use the WhatsApp button above."],
    ["Pilih WhatsApp atau email untuk melanjutkan.", "Choose WhatsApp or email to continue."],
    ["Draf pesan siap. Tinjau dahulu sebelum membuka aplikasi.", "Your draft is ready. Review it before opening the app."],
    ["Form brief memerlukan JavaScript. Anda tetap dapat menghubungi saya lewat tombol WhatsApp atau email di atas.", "The inquiry form requires JavaScript. You can still contact me using the WhatsApp or email buttons above."],
    ["01 / TENTANG SAYA", "01 / ABOUT ME"],
    ["Insinyur Jaringan · Infrastruktur Jaringan & Pusat Data", "Network Engineer · Network & Data Center Infrastructure"],
    ["Insinyur Jaringan · Infrastruktur Jaringan & Pusat Data & Keamanan Siber", "Network Engineer · Network & Data Center Infrastructure & Cyber Security"],
    ["Navigasi utama", "Main navigation"],
    ["Kontrol halaman", "Page controls"],
    ["Navigasi", "Navigation"],
    ["Tentang", "About"],
    ["Pengalaman", "Experience"],
    ["Keahlian", "Skills"],
    ["Sertifikasi", "Certifications"],
    ["Layanan", "Services"],
    ["Kemitraan", "Partnerships"],
    ["Kontak", "Contact"],
    ["TERBUKA UNTUK PELUANG", "OPEN TO OPPORTUNITIES"],
    ["Terbuka untuk peluang", "Open to opportunities"],
    ["NETWORK ENGINEER", "NETWORK ENGINEER"],
    ["NETWORKING • DATA CENTER • SECURITY", "NETWORKING • DATA CENTER • SECURITY"],
    ["Bidang fokus", "Areas of focus"],
    ["Ringkasan portofolio", "Portfolio summary"],
    ["pengalaman & proyek", "experience & projects"],
    ["sertifikasi & pelatihan", "certifications & training"],
    ["penyedia sertifikasi", "certification providers"],
    ["Diskusikan peluang", "Discuss opportunities"],
    ["Diskusikan kebutuhan", "Discuss your needs"],
    ["Jelajahi layanan", "Explore services"],
    ["Kirim email", "Send an email"],
    ["Terbuka untuk peluang kerja, layanan IT, pelatihan, dan bimbingan teknis.", "Open to career opportunities, IT services, training, and technical mentoring."],
    ["Lihat pengalaman", "View experience"],
    ["CV versi cetak", "Printable resume"],
    ["Lihat / unduh CV", "View / download resume"],
    ["Kenali perjalanan profesional", "Explore my professional journey"],
    ["Lihat perjalanan profesional", "Explore my professional journey"],
    ["Saya menangani implementasi dan dukungan infrastruktur jaringan serta data center. Pengalaman saya juga mencakup network access control (NAC), dukungan operasi keamanan, dan pelatihan teknis.", "I support the implementation and operation of network and data center infrastructure. My experience also includes network access control (NAC), security operations support, and technical training."],
    ["Menghubungkan kebutuhan operasional dengan langkah teknis yang jelas.", "Connecting operational needs with clear technical steps."],
    ["Saya bekerja di bidang jaringan dan infrastruktur data center, dengan pengalaman pada implementasi, pemeliharaan, migrasi, network access control (NAC), serta dukungan operasi keamanan. Saya terbiasa berkolaborasi dengan tim teknis dan mendukung pekerjaan yang memerlukan koordinasi serta dokumentasi.", "I work in networking and data center infrastructure, with experience in implementation, maintenance, migration, network access control (NAC), and security operations support. I collaborate with technical teams and support work that requires coordination and documentation."],
    ["Saya juga memiliki pengalaman sebagai trainer networking. Saya terbuka untuk peluang profesional, layanan teknis, pelatihan, dan bimbingan yang sesuai dengan kompetensi serta ruang lingkup yang disepakati.", "I also have experience as a networking trainer. I am open to professional opportunities, technical services, training, and mentoring that align with my skills and an agreed scope."],
    ["Terhubung di LinkedIn", "Connect on LinkedIn"],
    ["VIDEO PERKENALAN", "INTRODUCTION VIDEO"],
    ["Kenali saya lebih dekat", "Get to know me"],
    ["Video singkat tentang pengalaman dan fokus profesional saya.", "A short video about my experience and professional focus."],
    ["Ruang lingkup pengalaman", "Areas of experience"],
    ["Jaringan & wireless", "Networking & wireless"],
    ["Instalasi, konfigurasi, dokumentasi, dan penanganan gangguan jaringan.", "Network installation, configuration, documentation, and troubleshooting."],
    ["Dukungan implementasi, migrasi, pemantauan, dan pemeliharaan infrastruktur.", "Implementation, migration, monitoring, and infrastructure maintenance support."],
    ["Pengalaman pemantauan, eskalasi, pelaporan, dan dukungan operasional keamanan.", "Experience in monitoring, escalation, reporting, and security operations support."],
    ["Kontribusi di beragam lingkungan kerja.", "Contributions across diverse work environments."],
    ["Jelajahi pengalaman berdasarkan bidang untuk meninjau peran, periode, dan lingkup kontribusi yang tercatat.", "Explore experience by area to review documented roles, time periods, and contributions."],
    ["Cari pengalaman", "Search experience"],
    ["Cari perusahaan, proyek, atau keahlian", "Search companies, projects, or skills"],
    ["Hapus pencarian pengalaman", "Clear experience search"],
    ["Filter pengalaman", "Filter experience"],
    ["Semua", "All"],
    ["DOKUMENTASI PEKERJAAN", "WORK DOCUMENTATION"],
    ["Hasil dan kegiatan kerja", "Work results and activities"],
    ["Dokumentasi kegiatan dan hasil kerja yang dapat dibagikan.", "Shareable documentation of work activities and results."],
    ["Cari dokumentasi", "Search documentation"],
    ["Judul, proyek, atau keterangan", "Title, project, or caption"],
    ["Jenis media", "Media type"],
    ["Semua media", "All media"],
    ["Foto", "Photo"],
    ["Video", "Video"],
    ["Bidang", "Area"],
    ["Semua bidang", "All areas"],
    ["Tidak ada dokumentasi yang cocok. Coba ubah kata kunci atau filter.", "No matching documentation. Try changing the search term or filters."],
    ["KAPABILITAS", "CAPABILITIES"],
    ["Kapabilitas yang didukung pengalaman dan sertifikasi.", "Capabilities supported by experience and certifications."],
    ["Area berikut dirangkum dari riwayat pengalaman dan sertifikasi; ini bukan penilaian tingkat kompetensi.", "These areas are summarized from experience and certifications; they are not a competency assessment."],
    ["Keahlian akan ditampilkan setelah data pengalaman dan sertifikasi dimuat.", "Skills will appear once experience and certification data has loaded."],
    ["Bukti relevan yang tercantum di portofolio:", "Relevant evidence listed in the portfolio:"],
    ["pengalaman", "experience"],
    ["sertifikasi", "certifications"],
    ["Setiap area menghubungkan pengalaman dan sertifikasi relevan yang tercantum di portofolio.", "Each area links to relevant experience and certifications listed in the portfolio."],
    ["Jumlah bukti bukan skor kompetensi; rincian pekerjaan dan sertifikat menjadi acuan utama.", "Evidence counts are not competency scores; review the role details and certificates."],
    ["Pilih penyedia untuk melihat sertifikasi dan pelatihan yang tercantum di portofolio.", "Select a provider to view the certifications and training listed in the portfolio."],
    ["Sertifikasi dan pelatihan teknis", "Technical certifications and training"],
    ["Penyedia sertifikasi", "Certification providers"],
    ["Ketuk untuk melihat preview ↗", "Select to preview ↗"],
    ["Bukti sertifikat belum diunggah", "Certificate evidence has not been uploaded"],
    ["Sertifikasi dari penyedia ini akan ditampilkan di sini.", "Certifications from this provider will appear here."],
    ["Untuk detail masa berlaku atau verifikasi sertifikat, silakan hubungi saya secara langsung.", "For certificate validity or verification details, please contact me directly."],
    ["05 / LAYANAN & PENDAMPINGAN", "05 / SERVICES & MENTORING"],
    ["Mulai dari kebutuhan nyata, lanjutkan dengan ruang lingkup yang jelas.", "Start with a real need, then define a clear scope."],
    ["Setiap layanan dimulai dengan memahami konteks. Tujuan, ruang lingkup, jadwal, dan estimasi dibahas sebelum pekerjaan dimulai.", "Every service starts with understanding the context. Goals, scope, schedule, and estimates are discussed before work begins."],
    ["Jaringan & Wi-Fi", "Networking & Wi-Fi"],
    ["Perencanaan dasar, konfigurasi router/switch/access point, optimasi konektivitas, troubleshooting, dan dokumentasi jaringan.", "Basic planning, router/switch/access point configuration, connectivity optimization, troubleshooting, and network documentation."],
    ["Tanyakan layanan", "Ask about this service"],
    ["Setup & troubleshooting", "Setup & troubleshooting"],
    ["Bantuan teknis untuk kendala perangkat, konektivitas, konfigurasi dasar, dan pemeliharaan kebutuhan IT sehari-hari.", "Technical help with device issues, connectivity, basic configuration, and everyday IT maintenance."],
    ["Ceritakan kendala", "Describe the issue"],
    ["Infrastruktur & data center", "Infrastructure & data center"],
    ["Konsultasi teknis seputar implementasi, pemeliharaan, migrasi, dan dokumentasi infrastruktur berdasarkan lingkup proyek.", "Technical consultation on infrastructure implementation, maintenance, migration, and documentation based on project scope."],
    ["Bahas proyek", "Discuss a project"],
    ["Pelatihan networking", "Networking training"],
    ["Sesi belajar terarah, latihan lab, dan penguatan konsep jaringan sesuai tingkat pengalaman dan tujuan belajar.", "Structured learning sessions, lab practice, and networking fundamentals tailored to your experience and learning goals."],
    ["Susun sesi belajar", "Plan a learning session"],
    ["Bimbingan kuliah & proyek teknis", "Coursework & technical project mentoring"],
    ["Diskusi konsep, arahan praktikum, troubleshooting, dan review agar Anda memahami proses serta mengerjakan tugas secara mandiri.", "Concept discussions, lab guidance, troubleshooting, and reviews to help you understand the process and complete your own work."],
    ["Pendampingan berfokus pada proses belajar; ide, kode, dan hasil akhir tetap menjadi karya serta tanggung jawab mahasiswa.", "Mentoring focuses on the learning process; ideas, code, and final submissions remain the student's own work and responsibility."],
    ["Tanya bimbingan", "Ask about mentoring"],
    ["Pemeliharaan website", "Website maintenance"],
    ["Bantuan pembaruan konten dan pengecekan fungsi website sederhana sesuai platform dan kebutuhan yang dibahas.", "Content updates and functional checks for simple websites, based on the platform and agreed requirements."],
    ["Bahas kebutuhan", "Discuss your needs"],
    ["CARA KERJA", "HOW IT WORKS"],
    ["Mulai dari percakapan yang jelas.", "Start with a clear conversation."],
    ["Ceritakan konteks", "Share the context"],
    ["Tujuan, kebutuhan, dan batasan.", "Goals, needs, and constraints."],
    ["Sepakati ruang lingkup", "Agree on the scope"],
    ["Langkah, jadwal, dan estimasi dibahas di awal.", "Steps, timing, and estimates are discussed upfront."],
    ["Kerjakan bersama", "Work together"],
    ["Update jelas, dokumentasi, dan serah terima sesuai kesepakatan.", "Clear updates, documentation, and handover as agreed."],
    ["PANDUAN SINGKAT", "QUICK GUIDE"],
    ["Beberapa hal sebelum memulai.", "A few things to know before getting started."],
    ["Belum yakin harus mulai dari mana? Bagian ini membantu menyiapkan percakapan awal.", "Not sure where to start? This section can help you prepare for the first conversation."],
    ["Informasi apa yang sebaiknya saya kirim?", "What information should I send?"],
    ["Sebutkan layanan yang dicari, tujuan atau kendala, perangkat/platform yang terlibat, dan target waktu. Hindari mengirim kata sandi, OTP, API key, atau konfigurasi yang memuat rahasia.", "Mention the service, your goal or issue, relevant devices/platforms, and target timing. Do not send passwords, one-time codes, API keys, or configurations containing secrets."],
    ["Bagaimana membahas biaya dan jadwal?", "How are cost and timing discussed?"],
    ["Setelah kebutuhan dan ruang lingkup dipahami, langkah kerja, jadwal, estimasi biaya, dan hasil serah terima dibicarakan sebelum pekerjaan dimulai.", "Once the need and scope are understood, the approach, schedule, cost estimate, and handover are discussed before work begins."],
    ["Apakah bisa membantu tugas atau proyek kuliah?", "Can you help with coursework or a college project?"],
    ["Bisa dalam bentuk bimbingan konsep, arahan praktikum, troubleshooting, dan review. Saya tidak mengerjakan atau menulis tugas untuk diklaim sebagai karya mahasiswa.", "Yes, through concept mentoring, lab guidance, troubleshooting, and review. I do not complete or write assignments to be submitted as a student's own work."],
    ["Bagaimana jika saya belum tahu solusi yang dibutuhkan?", "What if I am not sure what solution I need?"],
    ["Tidak apa-apa. Ceritakan gejala, tujuan, dan batasan yang sudah diketahui; kita bahas kemungkinan langkah berikutnya dan kecocokan lingkupnya.", "That is okay. Share the symptoms, goals, and known constraints; we can discuss possible next steps and whether the scope is a good fit."],
    ["Portofolio Rio Januardi Putra, Network Engineer di bidang jaringan dan infrastruktur data center. Terbuka untuk peluang profesional, layanan IT, pelatihan, dan bimbingan teknis.", "Portfolio of Rio Januardi Putra, a Network Engineer focused on networking and data center infrastructure. Open to professional opportunities, IT services, training, and technical mentoring."],
    ["Untuk peluang profesional, konsultasi jaringan dan infrastruktur, pelatihan, atau kolaborasi, kirim ringkasan konteks melalui WhatsApp atau email. Hindari menyertakan kredensial maupun data sensitif.", "For professional opportunities, network and infrastructure consultations, training, or collaboration, share a brief context via WhatsApp or email. Do not include credentials or sensitive data."],
    ["FIELD TOOL / SIGNAL → SCOPE", "FIELD TOOL / SIGNAL → SCOPE"],
    ["Ubah gejala jaringan menjadi brief yang berguna.", "Turn network symptoms into a useful brief."],
    ["Pilih kondisi yang ingin dibahas. Alat ini membantu merapikan catatan awal—bukan memindai jaringan, mengukur performa, atau mendiagnosis penyebab.", "Select the conditions you would like to discuss. This tool helps organize initial notes—it does not scan a network, measure performance, or diagnose causes."],
    ["Pilihan tetap di browser Anda sampai Anda sendiri menyalin ringkasannya ke brief konsultasi.", "Your selections stay in this browser until you choose to copy the summary into an inquiry."],
    ["Hal apa yang paling sesuai dengan kondisi Anda?", "Which of these best describes your situation?"],
    ["Wi-Fi lemah atau terputus di area tertentu", "Weak or dropped Wi-Fi in a specific area"],
    ["Lokasi, jam kejadian, dan perangkat yang terdampak.", "Location, time of occurrence, and affected devices."],
    ["Koneksi lambat atau gangguan berulang", "Slow connection or recurring interruptions"],
    ["Kapan mulai terjadi dan apakah berdampak ke satu atau banyak pengguna.", "When it started and whether one or many users are affected."],
    ["Dokumentasi perangkat atau topologi perlu ditinjau", "Device or topology documentation needs review"],
    ["Catatan aset, perubahan, dan gambaran jaringan yang tersedia.", "Available asset records, changes, and network diagrams."],
    ["Ada rencana penambahan pengguna, perangkat, atau lokasi", "Planning to add users, devices, or a location"],
    ["Perubahan yang direncanakan dan target waktunya.", "Planned changes and target timing."],
    ["Pengelolaan akses atau segmentasi jaringan perlu dibahas", "Network access management or segmentation needs discussion"],
    ["Kebutuhan dan batasan operasional—tanpa mengirim konfigurasi rahasia.", "Requirements and operational constraints—without sharing sensitive configuration."],
    ["Saya belum yakin; ingin mulai dari percakapan", "I am not sure yet; I would like to start with a conversation"],
    ["Catat gejala atau tujuan yang sudah diketahui.", "Note any symptoms or goals you already know."],
    ["Rangkai poin diskusi", "Prepare discussion points"],
    ["0 topik dipilih", "0 topics selected"],
    ["1 topik dipilih", "1 topic selected"],
    ["RINGKASAN LOKAL", "LOCAL SUMMARY"],
    ["Poin untuk percakapan awal", "Topics for an initial discussion"],
    ["Jika tersedia, siapkan area, waktu kejadian, dan perangkat yang terdampak. Jangan sertakan kata sandi, OTP, API key, atau konfigurasi rahasia.", "If available, note the area, timing, and affected devices. Do not include passwords, one-time codes, API keys, or sensitive configuration."],
    ["Gunakan di brief konsultasi", "Use in the inquiry brief"],
    ["Pilih minimal satu topik untuk menyiapkan ringkasan.", "Select at least one topic to prepare a summary."],
    ["Ringkasan telah ditambahkan ke brief. Tinjau dan sesuaikan sebelum membuat draf.", "The summary has been added to the brief. Review and adjust it before creating a draft."],
    ["Ringkasan dan teks yang sudah ada melebihi batas 600 karakter. Ringkas teks brief terlebih dahulu.", "The summary and existing text exceed the 600-character limit. Shorten the brief first."],
    ["Form brief atau kolom detail tidak ditemukan. Ringkasan belum disalin.", "The inquiry form or details field could not be found. The summary was not copied."],
    ["Ringkasan belum dapat disiapkan karena label topik tidak tersedia.", "The summary could not be prepared because a topic label is unavailable."],
    ["KOLABORASI", "COLLABORATION"],
    ["KOLABORASI & KEMITRAAN", "COLLABORATION & PARTNERSHIPS"],
    ["Kolaborasi yang memberi nilai bagi kedua pihak.", "Collaboration that creates value for both sides."],
    ["Lihat profil mitra yang telah disetujui untuk ditampilkan. Peluang kolaborasi baru dibahas berdasarkan kebutuhan, peran, dan manfaat yang disepakati bersama.", "Explore partner profiles approved for publication. New opportunities are discussed based on needs, roles, and mutually agreed benefits."],
    ["RUANG KOLABORASI", "COLLABORATION OPPORTUNITIES"],
    ["Mulai dari kebutuhan nyata, lalu rancang hasil bersama.", "Start with a real need, then shape the outcome together."],
    ["Terbuka untuk organisasi, bisnis, lembaga pendidikan, dan mitra teknologi pada area jaringan, data center, keamanan IT, serta pelatihan teknis.", "Open to organizations, businesses, educational institutions, and technology partners in networking, data centers, IT security, and technical training."],
    ["Bidang kolaborasi", "Collaboration areas"],
    ["Infrastruktur jaringan", "Network infrastructure"],
    ["Keamanan jaringan", "Network security"],
    ["Pelatihan IT", "IT training"],
    ["DAFTAR MITRA TERPUBLIKASI", "PUBLISHED PARTNERS"],
    ["Direktori organisasi dan mitra", "Organizations and partners directory"],
    ["Memuat daftar mitra…", "Loading partner directory…"],
    ["Profil ditampilkan setelah disetujui untuk dipublikasikan. Kunjungi situs resmi yang tercantum untuk mengenal organisasi dan layanannya.", "Profiles are shown after approval for publication. Visit the listed official websites to learn about each organization and its services."],
    ["Nama, bidang, atau kolaborasi", "Name, area, or collaboration"],
    ["Cari mitra", "Search partners"],
    ["Informasi mitra mengikuti data yang disetujui untuk ditampilkan. Tautan website mengarah langsung ke situs resmi yang dicantumkan.", "Partner information follows the data approved for publication. Website links lead directly to the listed official sites."],
    ["POTENSI NILAI BERSAMA", "POTENTIAL SHARED VALUE"],
    ["Manfaat perlu jelas untuk kedua pihak.", "Benefits should be clear to both parties."],
    ["Berikut ruang manfaat yang dapat dibicarakan—bukan klaim hasil dari kerja sama tertentu.", "The following are potential benefits to discuss—not claims about the results of a specific partnership."],
    ["Untuk mitra", "For partners"],
    ["Dukungan teknis yang disesuaikan dengan kebutuhan, pertukaran pengetahuan, serta dokumentasi dan serah terima yang disepakati.", "Technical support tailored to needs, knowledge sharing, and agreed documentation and handover."],
    ["Untuk saya", "For me"],
    ["Kesempatan berkontribusi pada kebutuhan nyata, berbagi praktik teknis, dan membangun hubungan profesional yang berkelanjutan.", "An opportunity to address real needs, share technical practices, and build lasting professional relationships."],
    ["LANGKAH BERIKUTNYA", "NEXT STEPS"],
    ["Tahapan memulai kolaborasi", "Steps to start a collaboration"],
    ["Ada peluang yang cocok?", "Have a suitable opportunity?"],
    ["Ceritakan organisasi, tantangan, target, dan kontribusi yang diharapkan dari masing-masing pihak. Kita bahas kecocokan, ruang lingkup, dan langkah berikutnya secara langsung.", "Share the organization, challenge, goals, and expected contributions from each side. We can discuss fit, scope, and next steps directly."],
    ["Kenali kebutuhan", "Understand the need"],
    ["Konteks, target, dan pihak yang terlibat.", "Context, goals, and stakeholders."],
    ["Samakan manfaat", "Align on benefits"],
    ["Peran, ruang lingkup, dan hasil yang realistis.", "Roles, scope, and realistic outcomes."],
    ["Tentukan langkah", "Agree on next steps"],
    ["Sepakati tindak lanjut dan komunikasi.", "Agree on follow-up and communication."],
    ["Ajukan diskusi kolaborasi", "Discuss a collaboration"],
    ["Pesan WhatsApp dapat ditinjau dan disesuaikan sebelum dikirim.", "You can review and edit the WhatsApp message before sending it."],
    ["Mari bicarakan peluang berikutnya.", "Let's discuss the next opportunity."],
    ["Untuk peluang kerja, kebutuhan jaringan dan infrastruktur, pelatihan, atau kemitraan teknologi, hubungi saya melalui WhatsApp dan sertakan konteks yang ingin dibahas.", "For job opportunities, networking and infrastructure needs, training, or technology partnerships, contact me on WhatsApp and include the context you would like to discuss."],
    ["Kembali ke portofolio", "Back to portfolio"],
    ["Pengalaman diurutkan berdasarkan periode terbaru; gunakan angka urutan untuk mengatur item dengan periode yang sama.", "Experience is sorted by the most recent period; use the order number to prioritize items with the same period."],
    ["Layanan IT dan pendampingan akademik", "IT services and academic project guidance"],
    ["LAYANAN IT & PENDAMPINGAN AKADEMIK", "IT SERVICES & ACADEMIC PROJECT GUIDANCE"],
    ["Butuh dukungan untuk tugas atau proyek IT?", "Need support with an IT assignment or project?"],
    ["Saya menerima konsultasi dan pendampingan teknis untuk mahasiswa—mulai dari praktikum dan tugas akhir hingga proyek IT lainnya. Saya membantu menjelaskan konsep, meninjau pendekatan, dan memecahkan kendala agar Anda tetap memahami dan mengerjakan karya sendiri. Saya juga melayani kebutuhan IT seperti jaringan, konfigurasi perangkat, troubleshooting, dan website.", "I offer technical consultation and guidance for students, from lab work and capstone projects to other IT projects. I help explain concepts, review approaches, and troubleshoot issues so you can understand and complete your own work. I also provide IT services such as networking, device configuration, troubleshooting, and website support."],
    ["Tanyakan layanan melalui WhatsApp", "Ask about services on WhatsApp"],
    ["Lihat ruang lingkup pekerjaan", "View role details"],
    ["Lihat ukuran penuh ↗", "View full size ↗"],
    ["Eskalasi", "Escalation"],
    ["- Eskalasi", "- Escalation"],
    ["- Analisis", "- Analysis"],
    ["sementara", "temporary"],
    ["Insinyur Jaringan", "Network Engineer"],
    ["Insinyur Jaringan / Spesialis IT", "Network Engineer / IT Specialist"],
    ["Pemimpin Bersama - Insinyur Jaringan", "Co-Lead - Network Engineer"],
    ["Dukungan Jaringan", "Network Support"],
    ["Kontrol Akses Jaringan", "Network Access Control"],
    ["Operasi Keamanan (SecOps)", "Security Operations (SecOps)"],
    ["Pusat Operasi Keamanan", "Security Operations Center"],
    ["Insinyur Pusat Data", "Data Center Engineer"],
    ["Pusat Data", "Data Center"],
    ["INSINYUR JARINGAN", "NETWORK ENGINEER"],
    ["Konfigurasi ISE Posturing", "ISE Posturing Configuration"],
    ["Konfigurasi Cisco AnyConnect (VPN)", "Cisco AnyConnect (VPN) Configuration"],
    ["Integrasi Cisco ISE dengan Active Directory (AD)", "Cisco ISE integration with Active Directory (AD)"],
    ["Persiapan migrasi konfigurasi dari server ISE temporary ke perangkat ISE utama", "Preparing to migrate the configuration from the temporary ISE server to the main ISE appliance"],
    ["H3C Network & Wireless: Melakukan konfigurasi end-to-end pada perangkat jaringan H3C (seperti Switch, Router, dan Access Point) untuk menjamin stabilitas dan performa konektivitas nirkabel dan kabel.", "H3C Network & Wireless: Perform end-to-end configuration of H3C network devices, including switches, routers, and access points, to ensure stable wired and wireless connectivity."],
    ["H3C Firewall & Keamanan: Mengimplementasikan kebijakan keamanan dan ruleset pada H3C Firewall untuk memproteksi perimeter dan memastikan kepatuhan terhadap regulasi keamanan data.", "H3C Firewall & Security: Implement security policies and rule sets on H3C firewalls to protect the network perimeter and comply with data security requirements."],
    ["Server NMS H3C: Melakukan instalasi, konfigurasi, dan tuning Server NMS (Network Management System) berbasis H3C untuk memantau, mengelola, dan mendiagnosis seluruh perangkat H3C secara terpusat dan real-time", "H3C NMS Server: Install, configure, and tune the H3C-based Network Management System (NMS) server to centrally monitor, manage, and diagnose all H3C devices in real time."],
    ["Saya adalah profesional IT yang senang menangani kebutuhan jaringan dan infrastruktur secara langsung. Pengalaman saya mencakup instalasi dan pemeliharaan perangkat jaringan, pengelolaan website, pelatihan networking, serta pekerjaan di lingkungan data center.", "I am an IT professional who enjoys working hands-on with networking and infrastructure needs. My experience includes installing and maintaining network equipment, managing websites, delivering networking training, and working in data center environments."],
    ["Saya juga terus mengembangkan pemahaman di bidang keamanan siber. Saya terbuka untuk peluang kerja, kolaborasi, konsultasi, dan kebutuhan layanan IT.", "I continue to develop my knowledge of cybersecurity. I am open to career opportunities, collaboration, consulting, and other IT service requests."],
    ["ADVOKAT & KONSULTAN HUKUM", "ATTORNEYS & LEGAL CONSULTANTS"],
    ["LAW FIRM RAHK didirikan oleh praktisi hukum berpengalaman Rei Annur Hadiy Kahono, S.H.,M.H yang memiliki spesialisasi komprehensif di bidang litigasi pidana/perdata serta konsultasi hukum korporasi dan ketenagakerjaan. Kami memahami bahwa setiap masalah hukum membawa dampak langsung terhadap reputasi, kelangsungan bisnis, serta kenyamanan hidup Anda.", "LAW FIRM RAHK was established by experienced legal practitioner Rei Annur Hadiy Kahono, S.H., M.H., whose practice covers criminal and civil litigation as well as corporate and employment law consulting. We understand that every legal issue can directly affect your reputation, business continuity, and peace of mind."],
    ["Training IT Network", "IT Networking Training"],
    ["Kegiatan Pemamaparan Materi pada saat training IT Networking", "IT Networking Training Presentation Session"],
    ["Show Plan Konfigurasi", "Configuration Plan Presentation"],
    ["Menjelaskan Rencana Konfigursi Kepada User", "Explaining the Configuration Plan to the User"],
    ["Konfigurasi Perangkat", "Device Configuration"],
    ["Melakukan Setup Konfigurasi perangkat ALTAI", "Setting Up ALTAI Device Configurations"],
    ["Badan Siber dan Sandi Negara", "National Cyber and Crypto Agency (BSSN)"],
    ["Badan Pengawas Pemilihan Umum", "General Elections Supervisory Agency (Bawaslu)"],
    ["Mabes Polri", "Indonesian National Police Headquarters"],
    ["Institut Teknologi Tangerang Selatan", "South Tangerang Institute of Technology"],
    ["Berkolaborasi dengan vendor dan engineer.", "Collaborated with vendors and engineers."],
    ["Hubungi melalui WhatsApp", "Contact me on WhatsApp"],
    ["Temukan saya di", "Find me on"],
    ["Preview sertifikat", "Certificate preview"],
    ["Tutup preview", "Close preview"],
    ["Dokumentasi sebelumnya", "Previous documentation"],
    ["← Sebelumnya", "← Previous"],
    ["Berikutnya →", "Next →"],
    ["Buka file di tab baru ↗", "Open file in a new tab ↗"],
    ["Buka file asli ↗", "Open original file ↗"],
    ["Kembali ke atas", "Back to top"],
    ["Jaringan andal dimulai dari kolaborasi yang tepat.", "Reliable networks begin with the right collaboration."],
    ["Dibuat dengan semangat teknologi.", "Built with a passion for technology."],
    ["← Kembali ke portofolio", "← Back to portfolio"],
    ["Cetak / Simpan PDF", "Print / Save PDF"],
    ["PROFIL PROFESIONAL", "PROFESSIONAL PROFILE"],
    ["Ringkasan", "Summary"],
    ["Ringkasan profil akan ditampilkan setelah pengaturan situs dimuat.", "The profile summary will appear after site settings load."],
    ["Pengalaman & Proyek", "Experience & Projects"],
    ["Keahlian berbasis bukti", "Evidence-based skills"],
    ["Area berikut diturunkan dari kata kunci pada pengalaman dan sertifikasi; tautan membuka bukti terkait.", "These areas are derived from keywords in experience and certifications; links open the related evidence."],
    ["Memuat riwayat pengalaman dan proyek…", "Loading experience and projects…"],
    ["Memuat bukti keahlian…", "Loading skills evidence…"],
    ["Memuat sertifikasi…", "Loading certifications…"],
    ["Sertifikasi & Pelatihan", "Certifications & Training"],
    ["Profil publik · Informasi mengikuti data portofolio", "Public profile · Information reflects portfolio data"],
    ["Profil profesional", "Professional profile"],
    ["Tautan kontak belum tersedia.", "Contact links are not available."],
    ["Bukti tanpa judul", "Untitled evidence"],
    ["Belum ada pengalaman atau proyek publik yang tercantum.", "No public experience or projects have been listed."],
    ["Belum ada bukti pengalaman atau sertifikasi untuk dirangkum sebagai keahlian.", "There is no experience or certification evidence to summarize as skills yet."],
    ["Lihat bukti sertifikat ↗", "View certificate evidence ↗"],
    ["Bukti sertifikat belum diunggah.", "Certificate evidence has not been uploaded."],
    ["Riwayat dimuat; pengaturan situs tidak tersedia, sehingga ringkasan memakai pengaturan bawaan.", "Experience loaded; site settings are unavailable, so the summary uses defaults."],
    ["Profil profesional diperbarui dari data publik portofolio.", "Professional profile updated from public portfolio data."],
    ["Riwayat pengalaman dan proyek tidak dapat dimuat saat ini.", "Experience and projects cannot be loaded right now."],
    ["Bukti keahlian tidak dapat dimuat saat ini.", "Skills evidence cannot be loaded right now."],
    ["Sertifikasi tidak dapat dimuat saat ini.", "Certifications cannot be loaded right now."],
    ["Data terbaru belum dapat dimuat. Periksa koneksi Google Sheets dan konfigurasi Cloudflare.", "The latest data could not be loaded. Check the Google Sheets connection and Cloudflare configuration."],
    ["Data terbaru belum dapat dimuat. Konten bawaan ditampilkan; periksa koneksi Google Sheets dan konfigurasi Cloudflare.", "The latest data could not be loaded. Default content is shown; check the Google Sheets connection and Cloudflare configuration."],
    ["Panel privat · admin saja", "Private panel · administrators only"],
    ["MANAJEMEN KONTEN", "CONTENT MANAGEMENT"],
    ["Kelola portofolio", "Manage portfolio"],
    ["Perubahan yang disimpan akan langsung tampil di situs publik. Pengunjung hanya dapat melihat konten.", "Saved changes appear on the public site immediately. Visitors can only view content."],
    ["MASUK ADMIN", "ADMIN SIGN-IN"],
    ["Autentikasi diperlukan", "Authentication required"],
    ["Email admin", "Administrator email"],
    ["Kata sandi", "Password"],
    ["Masuk ke panel", "Sign in"],
    ["KONTEN PUBLIK", "PUBLIC CONTENT"],
    ["Kelola seluruh portofolio", "Manage the entire portfolio"],
    ["Keluar", "Sign out"],
    ["Kategori pengelolaan", "Management categories"],
    ["Pengalaman & sertifikasi", "Experience & certifications"],
    ["Brand penyedia", "Certification providers"],
    ["Dokumentasi kerja", "Work documentation"],
    ["Profil & tampilan", "Profile & appearance"],
    ["Tampilkan pengalaman", "Show experience"],
    ["Tampilkan sertifikasi", "Show certifications"],
    ["Klik untuk mengedit daftar", "Click to edit the list"],
    ["Skill teranalisis", "Analyzed skills"],
    ["Otomatis dari pengalaman & sertifikasi", "Calculated from experience & certifications"],
    ["BRAND PENYEDIA", "CERTIFICATION PROVIDER"],
    ["Tambah brand", "Add provider"],
    ["Nama penyedia", "Provider name"],
    ["Logo brand (PNG, JPG, WebP · maks. 10 MB)", "Provider logo (PNG, JPG, WebP · max 10 MB)"],
    ["Hapus logo brand saat disimpan", "Remove provider logo when saved"],
    ["Pratinjau logo brand", "Provider logo preview"],
    ["Simpan brand", "Save provider"],
    ["Batal edit", "Cancel editing"],
    ["Brand bisa ditambah, diedit, atau dihapus terpisah dari sertifikat. Brand yang masih dipakai sertifikat tidak dapat dihapus.", "Providers can be added, edited, or deleted separately from certifications. A provider used by a certification cannot be deleted."],
    ["DAFTAR BRAND", "PROVIDER LIST"],
    ["0 brand", "0 providers"],
    ["Belum ada brand penyedia. Tambahkan brand sebelum membuat sertifikasi baru.", "No providers yet. Add a provider before creating a certification."],
    ["PROFIL & IDENTITAS", "PROFILE & IDENTITY"],
    ["Edit teks, tautan, dan daftar pada situs", "Edit site text, links, and lists"],
    ["Untuk daftar seperti fokus, paragraf, dan sosial, gunakan satu item per baris. Format tautan sosial: Nama | URL.", "For lists such as focus areas, paragraphs, and social links, use one item per line. Social link format: Name | URL."],
    ["FOTO & VIDEO PROFIL", "PROFILE PHOTO & VIDEO"],
    ["Perbarui media profil", "Update profile media"],
    ["Foto: JPG/PNG/WebP maks. 10 MB. Video: MP4/WebM maks. 50 MB. Unggah file yang sudah dikompres agar cepat dibuka.", "Photo: JPG/PNG/WebP, max 10 MB. Video: MP4/WebM, max 50 MB. Compress files for faster loading."],
    ["Foto profil", "Profile photo"],
    ["Kembalikan ke foto bawaan", "Restore default photo"],
    ["Pratinjau foto profil", "Profile photo preview"],
    ["Video perkenalan (opsional)", "Introduction video (optional)"],
    ["Hapus video perkenalan", "Remove introduction video"],
    ["Animasi logo (opsional)", "Logo animation (optional)"],
    ["Kembalikan ke animasi bawaan", "Restore default animation"],
    ["CV PDF (opsional · maks. 10 MB)", "Resume PDF (optional · max 10 MB)"],
    ["Hapus CV dari situs", "Remove resume from site"],
    ["Pratinjau CV PDF", "Resume PDF preview"],
    ["Simpan perubahan situs", "Save site changes"],
    ["Pulihkan teks awal", "Restore default text"],
    ["Tambah bukti kegiatan", "Add work evidence"],
    ["Pengalaman / proyek", "Experience / project"],
    ["Judul kegiatan", "Activity title"],
    ["Contoh: Instalasi perangkat jaringan", "Example: Network equipment installation"],
    ["Deskripsi singkat", "Short description"],
    ["Jelaskan konteks kegiatan dan kontribusi Anda. Hindari data internal atau rahasia.", "Describe the activity and your contribution. Do not include internal or confidential information."],
    ["Teks alternatif / keterangan aksesibilitas", "Alt text / accessibility description"],
    ["Jelaskan apa yang tampak pada foto/video", "Describe what is visible in the photo/video"],
    ["Foto atau video (JPG/PNG/WebP maks. 10 MB; MP4/WebM maks. 50 MB)", "Photo or video (JPG/PNG/WebP max 10 MB; MP4/WebM max 50 MB)"],
    ["Urutan tampil", "Display order"],
    ["Tampilkan publik", "Publish"],
    ["Simpan dokumentasi", "Save documentation"],
    ["File disimpan di bucket publik: status draft menyembunyikan item dari galeri, bukan mengamankan URL file. Jangan unggah kredensial, konfigurasi sensitif, data pelanggan, atau area yang tidak diizinkan untuk dipublikasikan.", "Files are stored in a public bucket: draft status hides an item from the gallery but does not secure its URL. Do not upload credentials, sensitive configurations, customer data, or restricted areas."],
    ["MEDIA TERSIMPAN", "SAVED MEDIA"],
    ["0 dokumentasi", "0 items"],
    ["Belum ada dokumentasi kerja. Tambahkan foto atau video yang aman untuk dipublikasikan.", "No work documentation yet. Add photos or videos that are safe to publish."],
    ["DIREKTORI MITRA", "PARTNER DIRECTORY"],
    ["Tambah mitra", "Add partner"],
    ["Nama perusahaan / mitra", "Company / partner name"],
    ["Kategori / jenis kemitraan", "Category / partnership type"],
    ["Contoh: Pendidikan, pemerintahan, usaha lokal", "Example: Education, government, local business"],
    ["Website mitra", "Partner website"],
    ["URL situs resmi mitra (https://...)", "Official partner website URL (https://...)"],
    ["Deskripsi singkat", "Short description"],
    ["Tulis kolaborasi atau fokus yang benar-benar dapat dipublikasikan, serta nilai yang diberikan masing-masing pihak.", "Describe a collaboration or focus that can be shared publicly, and the value each party contributes."],
    ["Tampilkan di situs", "Show on site"],
    ["Logo mitra (PNG, JPG, WebP · maks. 10 MB)", "Partner logo (PNG, JPG, WebP · max 10 MB)"],
    ["Hapus logo saat disimpan", "Remove logo when saved"],
    ["Pratinjau logo mitra", "Partner logo preview"],
    ["Simpan mitra", "Save partner"],
    ["Mitra hanya tampil di halaman publik jika opsi “Tampilkan di situs” aktif.", "Partners appear on the public site only when “Show on site” is enabled."],
    ["MITRA TERDAFTAR", "REGISTERED PARTNERS"],
    ["0 mitra", "0 partners"],
    ["Belum ada mitra. Tambahkan mitra yang telah menyetujui publikasi.", "No partners yet. Add partners who have approved publication."],
    ["RIWAYAT FORMULIR LAMA", "LEGACY FORM SUBMISSIONS"],
    ["0 pengajuan", "0 submissions"],
    ["Status", "Status"],
    ["Menunggu ditinjau", "Pending review"],
    ["Sedang ditinjau", "Under review"],
    ["Disetujui", "Approved"],
    ["Tidak dilanjutkan", "Not proceeding"],
    ["Muat ulang", "Refresh"],
    ["Pengajuan baru menghubungi Rio langsung melalui WhatsApp dan tidak masuk ke inbox ini. Bagian ini menyimpan riwayat formulir lama yang hanya dapat diakses admin.", "New inquiries contact Rio directly through WhatsApp and do not appear in this inbox. This section stores legacy form submissions visible only to administrators."],
    ["EDIT", "EDITOR"],
    ["Tambah konten", "Add content"],
    ["Jenis konten", "Content type"],
    ["Pengalaman kerja", "Work experience"],
    ["Sertifikat / pelatihan", "Certification / training"],
    ["Nama / judul", "Name / title"],
    ["Perusahaan / penyedia sertifikasi", "Company / certification provider"],
    ["Organisasi bahasa Inggris", "English organization"],
    ["Judul bahasa Inggris", "English title"],
    ["Kategori bahasa Inggris", "English category"],
    ["Deskripsi bahasa Inggris", "English description"],
    ["Pilih brand penyedia", "Select a provider"],
    ["+ Tambah brand penyedia", "+ Add provider"],
    ["Periode / tahun", "Period / year"],
    ["Contoh: 2025 – Sekarang", "Example: May 2025 – Present"],
    ["Bidang / kategori", "Area / category"],
    ["Contoh: Data Center", "Example: Data Center"],
    ["Urutan dalam periode yang sama (angka kecil muncul lebih dahulu)", "Order within the same period (lower numbers appear first)"],
    ["Deskripsi / ruang lingkup", "Description / scope"],
    ["Teks alternatif bahasa Inggris", "English alternative text"],
    ["Caption bahasa Inggris", "English caption"],
    ["Ringkas peran, tanggung jawab, teknologi, skala, dan hasil yang dapat dipublikasikan.", "Summarize your role, responsibilities, technologies, scale, and results that may be shared publicly."],
    ["Logo / gambar pengalaman (PNG, JPG, WebP · maks. 10 MB)", "Experience logo / image (PNG, JPG, WebP · max 10 MB)"],
    ["Pratinjau gambar pengalaman", "Experience image preview"],
    ["Hapus gambar pengalaman saat disimpan", "Remove experience image when saved"],
    ["Logo penyedia sertifikasi (PNG, JPG, WebP · maks. 10 MB)", "Certification provider logo (PNG, JPG, WebP · max 10 MB)"],
    ["Hapus logo penyedia saat disimpan", "Remove provider logo when saved"],
    ["Pratinjau logo penyedia", "Provider logo preview"],
    ["Bukti sertifikat (PNG, JPG, WebP, PDF · maks. 10 MB)", "Certificate evidence (PNG, JPG, WebP, PDF · max 10 MB)"],
    ["Hapus bukti sertifikat saat disimpan", "Remove certificate evidence when saved"],
    ["Pratinjau bukti sertifikat PDF", "Certificate evidence PDF preview"],
    ["Simpan & publikasikan", "Save & publish"],
    ["Sertifikasi memiliki kolom logo dan bukti terpisah. Skill serta nilainya dianalisis otomatis dari pengalaman dan sertifikasi, bukan diedit manual.", "Certifications have separate fields for provider logos and evidence. Skills and their counts are derived from experience and certifications, not edited manually."],
    ["DAFTAR KONTEN", "CONTENT LIST"],
    ["Memuat…", "Loading…"],
    ["Tampilkan", "Show"],
    ["Cari konten…", "Search content…"],
    ["Cari konten", "Search content"],
    ["Skill dihitung otomatis dari konten yang tercantum. Gunakan Edit untuk memperbarui pengalaman, sertifikasi, logo, atau bukti sertifikat.", "Skills are calculated from listed content. Use Edit to update experience, certifications, logos, or certificate evidence."],
    ["Preview file", "File preview"],
    ["Tutup", "Close"],
    ["Preview PDF", "PDF preview"],
    ["Buka file di tab baru ↗", "Open file in a new tab ↗"],
    ["Beranda dan menu", "Home and navigation"],
    ["Tentang saya", "About me"],
    ["Bahasa Indonesia", "Indonesian"],
    ["Bahasa Inggris", "English"],
    ["Keahlian, pengalaman, dan sertifikasi", "Skills, experience, and certifications"],
    ["Kontak dan sosial", "Contact and social links"],
    ["Teks utama diisi dalam bahasa Indonesia; gunakan field English untuk padanannya. Untuk daftar fokus dan paragraf, gunakan satu item per baris. Format tautan sosial: Nama | URL.", "Enter primary text in Indonesian and use the English fields for translations. For focus areas and paragraphs, use one item per line. Social link format: Name | URL."],
    ["Nama", "Name"],
    ["Status / eyebrow", "Status / eyebrow"],
    ["Profesi", "Profession"],
    ["Deskripsi untuk mesin pencari", "Search engine description"],
    ["Deskripsi beranda", "Home page description"],
    ["Fokus (satu per baris)", "Focus areas (one per line)"],
    ["Caption foto", "Photo caption"],
    ["Judul catatan", "Note title"],
    ["Isi catatan", "Note text"],
    ["Teks tombol WhatsApp", "WhatsApp button text"],
    ["Teks tombol pengalaman", "Experience button text"],
    ["Label statistik pengalaman", "Experience statistic label"],
    ["Label statistik sertifikasi", "Certification statistic label"],
    ["Label statistik penyedia", "Provider statistic label"],
    ["Teks petunjuk gulir", "Scroll hint"],
    ["Menu Tentang", "About menu"],
    ["Menu Keahlian", "Skills menu"],
    ["Menu Pengalaman", "Experience menu"],
    ["Menu Sertifikasi", "Certifications menu"],
    ["Menu Kemitraan", "Partnerships menu"],
    ["Menu Kontak", "Contact menu"],
    ["Penanda bagian", "Section label"],
    ["Judul tentang", "About heading"],
    ["Paragraf tentang (satu per baris)", "About paragraphs (one per line)"],
    ["Teks tautan profil", "Profile link text"],
    ["URL profil", "Profile URL"],
    ["Judul keahlian", "Skills heading"],
    ["Deskripsi keahlian", "Skills description"],
    ["Catatan bukti keahlian", "Skills evidence note"],
    ["Keterangan bukti keahlian", "Skills evidence disclaimer"],
    ["Judul pengalaman", "Experience heading"],
    ["Deskripsi pengalaman", "Experience description"],
    ["Judul sertifikasi", "Certifications heading"],
    ["Deskripsi sertifikasi", "Certifications description"],
    ["Catatan sertifikasi", "Certifications note"],
    ["Penanda bagian kemitraan", "Partnership section label"],
    ["Judul kemitraan", "Partnership heading"],
    ["Deskripsi kemitraan", "Partnership description"],
    ["Judul kontak", "Contact heading"],
    ["Deskripsi kontak", "Contact description"],
    ["Judul tautan sosial", "Social links heading"],
    ["Teks footer", "Footer text"],
    ["Teks tombol kembali ke atas", "Back-to-top button text"],
    ["Link WhatsApp", "WhatsApp link"],
    ["Tautan sosial (Nama | URL; email: Email | mailto:alamat@domain.com)", "Social links (Name | URL; email: Email | mailto:address@domain.com)"],
    ["Belum ada konten pada kategori ini. Tambahkan melalui editor.", "No content in this category yet. Add some using the editor."],
    ["Belum ada brand penyedia. Tambahkan brand sebelum membuat sertifikasi baru.", "No providers yet. Add one before creating a certification."],
    ["Belum ada mitra. Tambahkan mitra yang telah menyetujui publikasi.", "No partners yet. Add partners who have approved publication."],
    ["Belum ada dokumentasi kerja. Tambahkan foto atau video yang aman untuk dipublikasikan.", "No work documentation yet. Add photos or videos that are safe to publish."],
    ["Mitra hanya tampil di halaman publik jika opsi “Tampilkan di situs” aktif.", "Partners appear on the public site only when “Show on site” is enabled."],
    ["Preview file", "File preview"],
    ["Tutup preview", "Close preview"],
    ["Tambahkan pengalaman atau sertifikasi agar area skill dapat dianalisis.", "Add experience or certifications to analyze skills."],
    ["Bukti terkait", "Related evidence"],
    ["Dokumentasi pekerjaan", "Work documentation"],
    ["Tautan situs perlu diperbarui", "The website link needs updating"],
    ["Situs resmi belum dicantumkan", "Official website not provided"],
    ["Kolaborator", "Collaborator"],
    ["Kunjungi situs mitra", "Visit partner website"],
    ["Tidak ada mitra yang cocok. Coba ubah kata kunci atau bidang.", "No matching partners. Try changing the search term or area."],
    ["Belum ada mitra aktif", "No active partners yet"],
    ["Belum ada mitra yang dipublikasikan. Profil dan situs mitra akan tampil di sini setelah diaktifkan di spreadsheet.", "No partners have been published. Partner profiles and websites will appear here after they are activated in the spreadsheet."],
    ["Sertifikasi dari penyedia ini akan ditampilkan di sini.", "Certifications from this provider will appear here."],
    ["Tidak ada dokumentasi yang cocok. Coba ubah kata kunci atau filter.", "No matching documentation. Try changing the search term or filters."],
    ["Konten bawaan ditampilkan; periksa kembali informasi sebelum mengandalkannya.", "Default content is shown; verify the information before relying on it."],
    ["Profil belum dapat dimuat. Coba lagi nanti.", "The profile could not be loaded. Try again later."],
    ["Simpan", "Save"],
    ["Edit", "Edit"],
    ["Hapus", "Delete"],
    ["Lihat bukti", "View evidence"],
    ["Lihat file", "View file"],
    ["Muat ulang", "Refresh"],
    ["Tampilkan lebih banyak", "Show more"],
    ["Tidak ada hasil", "No results"],
    ["Portofolio Rio Januardi Putra, Network Engineer dengan pengalaman di bidang jaringan, data center, keamanan jaringan, SecOps, dan pelatihan teknis.", "Rio Januardi Putra's portfolio as a Network Engineer with experience in networking, data centers, network security, SecOps, and technical training."],
    ["Fokus saya mencakup implementasi dan dukungan jaringan serta infrastruktur data center, network access control (NAC), operasi keamanan, dan pelatihan teknis.", "My work focuses on implementing and supporting networks and data center infrastructure, network access control (NAC), security operations, and technical training."],
    ["NETWORK ENGINEER / TERBUKA UNTUK PELUANG", "NETWORK ENGINEER / OPEN TO OPPORTUNITIES"],
    ["Terbuka untuk peluang", "Open to opportunities"],
    ["Karier dan kolaborasi di bidang infrastruktur IT", "Career opportunities and collaboration in IT infrastructure"],
    ["Diskusikan peluang kerja & kolaborasi", "Discuss career opportunities & collaboration"],
    ["pengalaman & proyek", "experience & projects"],
    ["sertifikasi & pelatihan", "certifications & training"],
    ["penyedia sertifikasi", "certification providers"],
    ["Kenali perjalanan profesional", "Explore my professional journey"],
    ["01 / PROFIL", "01 / PROFILE"],
    ["02 / PENGALAMAN & PROYEK", "02 / EXPERIENCE & PROJECTS"],
    ["02 / PENGALAMAN", "02 / EXPERIENCE"],
    ["03 / KEAHLIAN", "03 / SKILLS"],
    ["03 / KAPABILITAS", "03 / CAPABILITIES"],
    ["04 / SERTIFIKASI", "04 / CERTIFICATIONS"],
    ["05 / KEMITRAAN", "05 / PARTNERSHIPS"],
    ["05 / KEMITRAAN & KOLABORASI", "05 / PARTNERSHIPS & COLLABORATION"],
    ["06 / HUBUNGI SAYA", "06 / CONTACT"],
    ["Jaringan & wireless", "Networking & wireless"],
    ["Manajemen dan pemeliharaan website.", "Website management and maintenance."],
    ["Instalasi dan manajemen perangkat jaringan.", "Network equipment installation and management."],
    ["Instalasi dan manajemen jaringan.", "Network installation and management."],
    ["Pemeliharaan jaringan.", "Network maintenance."],
    ["Trainer IT Networking.", "IT networking trainer."],
    ["Instalasi, migrasi, dan pemeliharaan data center.", "Data center installation, migration, and maintenance."],
    ["Cari dokumentasi", "Search documentation"],
    ["Judul, proyek, atau keterangan", "Title, project, or caption"],
    ["Tampilkan semua", "Show all"],
    ["Masa berlaku", "Validity period"],
    ["Menyimpan konten…", "Saving content…"],
    ["Konten berhasil dipublikasikan.", "Content published successfully."],
    ["Data mitra berhasil disimpan.", "Partner data saved successfully."],
    ["Mitra berhasil dihapus.", "Partner deleted successfully."],
    ["Menyimpan data mitra…", "Saving partner data…"],
    ["Menyimpan tindak lanjut pengajuan…", "Saving submission follow-up…"],
    ["Status dan catatan pengajuan berhasil disimpan.", "Submission status and notes saved successfully."],
    ["Pengajuan berhasil dihapus.", "Submission deleted successfully."],
    ["Menyimpan brand…", "Saving provider…"],
    ["Brand berhasil disimpan.", "Provider saved successfully."],
    ["Brand berhasil dihapus.", "Provider deleted successfully."],
    ["Menyimpan pengaturan situs…", "Saving site settings…"],
    ["Pengaturan dan media profil berhasil disimpan.", "Site settings and profile media saved successfully."],
    ["Dokumentasi kerja berhasil disimpan.", "Work documentation saved successfully."],
    ["Dokumentasi kerja berhasil dihapus.", "Work documentation deleted successfully."],
    ["Konten berhasil dihapus.", "Content deleted successfully."],
    ["Anda telah keluar dari panel admin.", "You have signed out of the admin panel."],
    ["Daftar pengajuan berhasil dimuat ulang.", "Submission list refreshed successfully."],
    ["Masukkan tahun mulai yang valid.", "Enter a valid start year."],
    ["Masukkan tahun berakhir yang valid atau tandai pengalaman masih berlangsung.", "Enter a valid end year or mark the experience as ongoing."],
    ["Bulan berakhir tidak boleh lebih awal daripada bulan mulai pada tahun yang sama.", "The end month cannot be earlier than the start month in the same year."],
    ["Tahun mulai", "Start year"],
    ["Bulan mulai (opsional)", "Start month (optional)"],
    ["Tahun berakhir", "End year"],
    ["Bulan berakhir (opsional)", "End month (optional)"],
    ["Masih berlangsung", "Currently ongoing"],
    ["Tanpa bulan", "No month"],
    ["Tahun / periode sertifikat", "Certificate year / period"],
    ["Contoh: 2025 – 2026", "Example: 2025 – 2026"],
    ["Tanggal tidak valid", "Invalid date"],
    ["Periode kerja", "Employment period"],
    ["Situs pribadi", "Personal website"],
    ["Website", "Website"],
    ["Pendidikan", "Education"],
    ["Pemerintahan", "Government"],
    ["Usaha lokal", "Local business"],
    ["Analisis", "Analysis"],
    ["Keamanan siber", "Cybersecurity"],
    ["Pelatihan", "Training"],
    ["Jaringan", "Networking"],
    ["Pemantauan", "Monitoring"],
    ["Pelaporan", "Reporting"],
    ["Pemeliharaan", "Maintenance"],
    ["Fakultas", "Faculty"],
    ["Institut", "Institute"],
    ["Pusat", "Center"],
    ["Tidak ada mitra aktif", "No active partners"],
    ["Tautan situs perlu diperbarui", "The website link needs updating"],
    ["Situs resmi belum dicantumkan", "Official website not provided"],
    ["Item terhapus, tetapi daftar gagal dimuat ulang", "Item deleted, but the list could not be refreshed"],
    ["Status diperbarui.", "Status updated."],
    ["Semua perubahan tersimpan.", "All changes saved."],
    ["Tidak ditemukan", "Not found"],
    ["Ukuran penuh", "Full size"],
    ["Buka dokumentasi", "Open documentation"],
    ["Kunjungi situs resmi", "Visit official website"],
    ["Sertifikat", "Certificate"],
    ["Bukti sertifikat", "Certificate evidence"],
    ["Belum ada", "None yet"],
    ["Opsional", "Optional"],
    ["Sebelumnya", "Previous"],
    ["Berikutnya", "Next"],
    ["Januari", "January"],
    ["Februari", "February"],
    ["Maret", "March"],
    ["April", "April"],
    ["Mei", "May"],
    ["Juni", "June"],
    ["Juli", "July"],
    ["Agustus", "August"],
    ["September", "September"],
    ["Oktober", "October"],
    ["November", "November"],
    ["Desember", "December"],
    ["Infrastruktur Jaringan", "Network Infrastructure"],
    ["Wireless & Cabling", "Wireless & Cabling"],
    ["Cybersecurity & SecOps", "Cybersecurity & SecOps"],
    ["IT Training", "IT Training"],
    ["Website Management", "Website Management"],
    ["Gambar harus PNG/JPG/WebP dengan ukuran maksimum 10 MB.", "Images must be PNG/JPG/WebP and no larger than 10 MB."],
    ["Logo brand harus PNG/JPG/WebP dengan ukuran maksimum 10 MB.", "Provider logos must be PNG/JPG/WebP and no larger than 10 MB."],
    ["Periksa nama, kategori, deskripsi, dan urutan mitra sebelum menyimpan.", "Check the partner name, category, description, and display order before saving."],
    ["Mitra berhasil dihapus.", "Partner deleted successfully."],
    ["Brand ini masih digunakan oleh sertifikasi. Ubah atau hapus sertifikasi terkait terlebih dahulu.", "This provider is still used by a certification. Update or remove the related certification first."],
    ["Lengkapi nama, deskripsi, dan pilih perusahaan/brand penyedia sebelum menyimpan.", "Enter a name and description, and select a company/provider before saving."],
    ["Unggah bukti sertifikat berupa gambar atau PDF sebelum menyimpan.", "Upload certificate evidence as an image or PDF before saving."],
    ["Urutan tampil harus berupa bilangan bulat antara 0 dan 9999.", "Display order must be a whole number between 0 and 9999."],
    ["Lengkapi pengalaman, judul, keterangan aksesibilitas, media, dan urutan yang valid.", "Complete the experience, title, accessibility description, media, and a valid display order."],
    ["Teks awal dimuat ke formulir. Simpan perubahan untuk menerapkannya.", "Default text has been loaded into the form. Save the changes to apply them."],
    ["Foto profil harus PNG/JPG/WebP dengan ukuran maksimum 10 MB.", "Profile photos must be PNG/JPG/WebP and no larger than 10 MB."],
    ["Video profil harus MP4/WebM dengan ukuran maksimum 50 MB.", "Profile videos must be MP4/WebM and no larger than 50 MB."],
    ["Animasi logo harus MP4/WebM dengan ukuran maksimum 50 MB.", "Logo animations must be MP4/WebM and no larger than 50 MB."],
    ["CV harus berupa PDF dengan ukuran maksimum 10 MB.", "Resumes must be PDF files no larger than 10 MB."],
    ["Media harus berupa PNG/JPG/WebP (maks. 10 MB) atau MP4/WebM (maks. 50 MB).", "Media must be PNG/JPG/WebP (max 10 MB) or MP4/WebM (max 50 MB)."],
    ["Logo mitra harus PNG/JPG/WebP dengan ukuran maksimum 10 MB.", "Partner logos must be PNG/JPG/WebP and no larger than 10 MB."],
    ["Gambar pengalaman harus PNG/JPG/WebP dengan ukuran maksimum 10 MB.", "Experience images must be PNG/JPG/WebP and no larger than 10 MB."],
    ["Logo penyedia harus PNG/JPG/WebP dengan ukuran maksimum 10 MB.", "Provider logos must be PNG/JPG/WebP and no larger than 10 MB."],
    ["Bukti sertifikat harus PNG/JPG/WebP/PDF dengan ukuran maksimum 10 MB.", "Certificate evidence must be PNG/JPG/WebP/PDF and no larger than 10 MB."],
    ["Anda telah keluar dari panel admin.", "You have signed out of the admin panel."],
    ["Pilih foto", "Select a photo"],
    ["Periode / tahun", "Period / year"],
    ["Bulan mulai (opsional)", "Start month (optional)"],
    ["Bulan berakhir (opsional)", "End month (optional)"],
    ["2023 – Sekarang", "2023 – Present"],
    ["MikroTik Certified Network Associate", "MikroTik Certified Network Associate"]
];

const translations = new Map();
const exactTranslations = new Map();
translationPairs.forEach(([indonesian, english]) => {
    exactTranslations.set(indonesian.trim(), { id: indonesian, en: english });
    exactTranslations.set(english.trim(), { id: indonesian, en: english });
    translations.set(indonesian.trim().toLocaleLowerCase("id"), { id: indonesian, en: english });
    translations.set(english.trim().toLocaleLowerCase("en"), { id: indonesian, en: english });
});

const translationFragments = translationPairs
    .filter(([indonesian, english]) => indonesian.trim().length >= 9
        && english.trim().length >= 9
        && indonesian.trim().toLocaleLowerCase("id") !== english.trim().toLocaleLowerCase("en"))
    .map(([id, en]) => ({
        id: id.trim(),
        en: en.trim(),
        idPattern: new RegExp(`(^|[^\\p{L}\\p{N}])(${id.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?=$|[^\\p{L}\\p{N}])`, "giu"),
        enPattern: new RegExp(`(^|[^\\p{L}\\p{N}])(${en.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?=$|[^\\p{L}\\p{N}])`, "giu")
    }))
    .sort((left, right) => Math.max(right.id.length, right.en.length)
        - Math.max(left.id.length, left.en.length));

export function getLanguage() {
    try {
        return localStorage.getItem(LANGUAGE_STORAGE_KEY) === "en" ? "en" : "id";
    } catch {
        return "id";
    }
}

export function translateText(value, language = getLanguage()) {
    const text = String(value ?? "");
    const match = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const content = match?.[2] || "";
    const translation = exactTranslations.get(content.trim())
        || translations.get(content.trim().toLocaleLowerCase(language));
    if (translation) return `${match[1]}${translation[language]}${match[3]}`;

    const translatedCounts = content.match(/^(\d+) dari (\d+) pengalaman ditampilkan\.$/i);
    if (language === "en" && translatedCounts) {
        return `${match[1]}${translatedCounts[1]} of ${translatedCounts[2]} experiences shown.${match[3]}`;
    }
    const availableCount = content.match(/^(\d+) pengalaman tersedia\.$/i);
    if (language === "en" && availableCount) return `${match[1]}${availableCount[1]} experiences available.${match[3]}`;
    const docsCount = content.match(/^(\d+) dari (\d+) dokumentasi ditampilkan\.$/i);
    if (language === "en" && docsCount) return `${match[1]}${docsCount[1]} of ${docsCount[2]} items shown.${match[3]}`;
    const partnerCount = content.match(/^(\d+) dari (\d+) mitra ditampilkan\.?$/i);
    if (language === "en" && partnerCount) return `${match[1]}${partnerCount[1]} of ${partnerCount[2]} partners shown.${match[3]}`;
    if (language === "en" && /^Memuat profil publik…$/.test(content)) return `${match[1]}Loading public profile…${match[3]}`;
    if (language === "en" && /^(\d+) brand$/.test(content)) return `${match[1]}${content.match(/^(\d+)/)[1]} providers${match[3]}`;
    if (language === "en" && /^(\d+) mitra$/.test(content)) return `${match[1]}${content.match(/^(\d+)/)[1]} partners${match[3]}`;
    if (language === "en" && /^(\d+) pengajuan$/.test(content)) return `${match[1]}${content.match(/^(\d+)/)[1]} submissions${match[3]}`;
    if (language === "en") {
        const itemCount = content.match(/^(\d+) dari (\d+) item$/i);
        if (itemCount) return `${match[1]}${itemCount[1]} of ${itemCount[2]} items${match[3]}`;
        const mediaCount = content.match(/^(\d+) dokumentasi$/i);
        if (mediaCount) return `${match[1]}${mediaCount[1]} documentation items${match[3]}`;
        const experienceCount = content.match(/^(\d+) pengalaman$/i);
        if (experienceCount) return `${match[1]}${experienceCount[1]} experiences${match[3]}`;
        const certificationCount = content.match(/^(\d+) sertifikasi$/i);
        if (certificationCount) return `${match[1]}${certificationCount[1]} certifications${match[3]}`;
    }

    let translatedContent = content;
    translationFragments.forEach(({ id, en, idPattern, enPattern }) => {
        const target = language === "en" ? en : id;
        const pattern = language === "en" ? idPattern : enPattern;
        translatedContent = translatedContent.replace(pattern, (_, prefix, matched) => {
            const sourceLocale = language === "en" ? "id" : "en";
            if (matched === matched.toLocaleUpperCase(sourceLocale)) {
                return `${prefix}${target.toLocaleUpperCase(language)}`;
            }
            if (matched[0] === matched[0].toLocaleUpperCase(sourceLocale)) {
                return `${prefix}${target[0].toLocaleUpperCase(language)}${target.slice(1)}`;
            }
            return `${prefix}${target}`;
        });
    });
    if (translatedContent !== content) return `${match[1]}${translatedContent}${match[3]}`;
    return text;
}

function localizeNode(node, language) {
    const raw = node.nodeValue;
    const translated = translateText(raw, language);
    if (translated !== raw) node.nodeValue = translated;
}

function localizeElement(element, language) {
    if (!(element instanceof Element)) return;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
            const parent = node.parentElement;
            if (!node.nodeValue.trim() || parent?.closest("script,style,textarea,input,code,pre")) {
                return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
        }
    });
    let node;
    while ((node = walker.nextNode())) localizeNode(node, language);

    const attributes = ["aria-label", "aria-description", "alt", "placeholder", "title", "content"];
    [element, ...element.querySelectorAll("*")].forEach((item) => {
        attributes.forEach((attribute) => {
            const value = item.getAttribute(attribute);
            if (value === null) return;
            const translated = translateText(value, language);
            if (translated !== value) item.setAttribute(attribute, translated);
        });
    });
}

function updateLanguageToggle(language) {
    document.querySelectorAll("[data-language-toggle]").forEach((button) => {
        button.textContent = language === "id" ? "EN" : "ID";
        const label = language === "id" ? "Ganti ke Bahasa Inggris" : "Switch to Indonesian";
        button.setAttribute("aria-label", label);
        button.title = label;
    });
}

function setDocumentLanguage(language) {
    document.documentElement.lang = language;
    const locale = document.querySelector('meta[property="og:locale"]');
    if (locale) locale.content = language === "en" ? "en_US" : "id_ID";
    updateLanguageToggle(language);
    if (document.head) localizeElement(document.head, language);
    if (document.body) localizeElement(document.body, language);
}

export function initializeLanguageSwitcher() {
    const language = getLanguage();
    setDocumentLanguage(language);

    document.addEventListener("click", (event) => {
        const button = event.target.closest("[data-language-toggle]");
        if (!button) return;
        const nextLanguage = getLanguage() === "id" ? "en" : "id";
        try {
            localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
            sessionStorage.setItem(SCROLL_STORAGE_KEY, String(window.scrollY));
        } catch {
            window.location.reload();
            return;
        }
        window.location.reload();
    });

    if (document.body) {
        const observer = new MutationObserver((records) => {
            const currentLanguage = getLanguage();
            records.forEach((record) => {
                if (record.type === "attributes" && record.attributeName) {
                    const value = record.target.getAttribute(record.attributeName);
                    if (value === null) return;
                    const translated = translateText(value, currentLanguage);
                    if (translated !== value) record.target.setAttribute(record.attributeName, translated);
                }
                if (record.type === "characterData") localizeNode(record.target, currentLanguage);
                record.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE) localizeElement(node, currentLanguage);
                    else if (node.nodeType === Node.TEXT_NODE) localizeNode(node, currentLanguage);
                });
            });
        });
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["aria-label", "aria-description", "alt", "placeholder", "title", "content"],
            characterData: true,
            childList: true,
            subtree: true
        });
    }

    try {
        const scroll = sessionStorage.getItem(SCROLL_STORAGE_KEY);
        if (scroll !== null) {
            sessionStorage.removeItem(SCROLL_STORAGE_KEY);
            window.addEventListener("load", () => {
                window.setTimeout(() => window.scrollTo(0, Number(scroll) || 0), 300);
            }, { once: true });
        }
    } catch {
        return;
    }
}
