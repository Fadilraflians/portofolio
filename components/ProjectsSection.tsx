import React, { useState } from 'react';
import type { Project } from '../types';
import ProjectShowcase from './ProjectShowcase';
import ProjectDetailModal from './ProjectDetailModal';
import './SectionHead.css';
import './ProjectsSection.css';

const projectsData: Project[] = [
  {
    title: 'Lirik Coding',
    subtitle: 'Studio video lirik bergaya coding',
    description: 'Studio web untuk menyusun video lirik bergaya IDE, menyelaraskan teks per kata, dan mengekspor video vertikal MP4.',
    fullDescription: 'Lirik Coding (Lyric Studio) adalah studio web untuk membuat video lirik bergaya coding. Pengguna mengunggah audio atau mengambilnya dari tautan yang didukung, memilih bagian lagu, memasukkan lirik, lalu menjalankan analisis untuk menyusun timing per kata. Timing dapat dirapikan di timeline atau diselaraskan dengan Tap-to-sync. Pengguna dapat memilih gaya visual IDE 3D dan tema video, melihat pratinjau, lalu merender video MP4 vertikal 1080×1920 pada 30 fps. Studio juga menyediakan galeri proyek, antrean render, serta penyimpanan hasil MP4 ke cloud.',
    keyHighlights: [
      'Mengunggah audio atau mengambil audio dari tautan YouTube, TikTok, dan SoundCloud yang didukung.',
      'Memilih potongan lagu hingga 3 menit, mengisi judul, penyanyi, bahasa, dan lirik.',
      'Menganalisis vokal dan timing kata dengan Whisper; pemisahan vokal Demucs tersedia sebagai opsi.',
      'Merapikan timing per kata di timeline atau memakai Tap-to-sync.',
      'Memilih tema dan gaya video IDE 3D, kemudian merender MP4 vertikal 1080×1920 pada 30 fps.',
      'Mengelola proyek di galeri, antrean render, dan penyimpanan video hasil render ke cloud.',
    ],
    tags: ['Web Application', 'React', 'Remotion', 'Whisper', 'Video Editing'],
    imageUrl: '/project-lirik-coding.svg',
    ratio: 1.6,
    tone: '#a855f7',
    liveUrl: 'https://lirik-coding-one.vercel.app/',
    sourceUrl: 'https://github.com/Fadilraflians/Lirik-Coding',
  },
  {
    title: 'Apex Motorsports',
    subtitle: 'Game balap mobil 3D berbasis web',
    description: 'Game balap mobil berbasis web dengan garasi 3D, kustomisasi kendaraan, pilihan sirkuit, dan arena balap interaktif.',
    fullDescription: 'Apex Motorsports adalah game balap mobil berbasis web yang dibangun dengan Next.js, React, TypeScript, dan Three.js. Pengunjung dapat menjelajahi garasi 3D berisi 47 mobil, mencari dan memfilter kendaraan, memilih warna, lalu memilih dari 10 sirkuit sebelum masuk ke arena balap 3D. Pilihan mobil, warna, sirkuit, dan audio tersimpan di browser.',
    keyHighlights: [
      'Garasi 3D dengan 47 mobil, pencarian, filter merek dan kelas, serta kustomisasi warna.',
      'Sepuluh sirkuit dilengkapi foto, peta, dan detail lintasan.',
      'Arena balap 3D interaktif berbasis Three.js.',
      'Pilihan mobil, warna, sirkuit, dan audio tersimpan di browser.',
    ],
    tags: ['Game Development', 'Web Application', 'Next.js', 'React', 'TypeScript', 'Three.js'],
    imageUrl: '/project-apex-motorsports.webp',
    ratio: 0.733,
    focus: '50% 16.5%',
    tone: '#e0283a',
    liveUrl: 'https://apex-motorsports-five.vercel.app/',
    sourceUrl: 'https://github.com/Fadilraflians/Apex-motorsports',
  },
  {
    title: 'Kantor Agent',
    subtitle: 'Kantor AI 3D interaktif',
    description: 'Visualisasi kantor isometrik untuk melihat aktivitas agen AI melalui meja kerja, Mission Board, ringkasan, dan timelapse.',
    fullDescription: 'Kantor Agent adalah visualisasi kantor isometrik 3D yang dibangun dengan React dan Three.js. Agen ditampilkan di meja masing-masing saat bekerja, menulis laporan, belajar, atau beristirahat. Antarmukanya mencakup Mission Board, gelembung ringkasan aktivitas, penanda keputusan dan tugas mendesak, serta timelapse satu hari kerja.',
    keyHighlights: [
      'Kantor 3D isometrik dibangun dengan bentuk sederhana agar tetap ringan di ponsel.',
      'Aktivitas agen divisualisasikan melalui status dan meja kerja masing-masing.',
      'Mission Board, ringkasan aktivitas, dan penanda tugas yang perlu perhatian.',
      'Timelapse satu hari kerja dengan opsi merekamnya menjadi video.',
    ],
    tags: ['AI Agent', 'Web Application', 'React', 'TypeScript', 'Three.js', '3D Visualization'],
    imageUrl: '/project-kantor-agent.webp',
    ratio: 0.74,
    focus: '50% 30%',
    tone: '#f0a02c',
    sourceUrl: 'https://github.com/Fadilraflians/Kantor-Agent',
    liveUrl: 'https://kantor-agent-liard.vercel.app',
  },
  {
    title: 'Custom Dashboard',
    subtitle: 'Proyek Dashboard Kustom',
    description: 'Custom dashboard berbasis React dengan database Oracle, dilengkapi chatbot AI untuk menggali insight dan membuat card serta chart (pie, line, bar, scatter, area, donut).',
    keyHighlights: [
      'Chatbot AI untuk bertanya dan menggali insight dari data.',
      'Pembuatan card dan chart otomatis: pie, line, bar, scatter, area, dan donut.',
      'Frontend React dengan database Oracle.',
      'Ikon chatbot AI 3D, tampilan peta 3D untuk BOK Puskesmas, dan tampilan 3D kantor untuk PMO Tools.',
    ],
    tags: ['Web Application', 'Dashboard', 'React', 'Oracle', 'AI Chatbot'],
    imageUrl: '/project-dashboard.svg',
    ratio: 1.6,
    tone: '#22b8e6',
    sourceUrl: 'https://github.com/Fadilraflians/Dashboard-Custom',
  },
  {
    title: 'Dragon Fruit Classification System',
    subtitle: 'Klasifikasi Tingkat Kematangan Buah Naga dengan CNN (VGG16 & MobileNetV2)',
    date: 'November 2025',
    description: 'Sistem klasifikasi tingkat kematangan buah naga berbasis deep learning (CNN VGG16 dan MobileNetV2), tersedia sebagai aplikasi web Streamlit dan RESTful API FastAPI. Proyek Tugas Akhir.',
    fullDescription: 'Proyek Tugas Akhir yang mengklasifikasikan tingkat kematangan buah naga dari citra menggunakan dua arsitektur Convolutional Neural Network, yaitu VGG16 dan MobileNetV2. Sistem terdiri dari antarmuka web berbasis Streamlit untuk klasifikasi gambar, serta RESTful API berbasis FastAPI untuk akses programatik, lengkap dengan konfigurasi deployment.',
    keyHighlights: [
      'Dua model CNN (VGG16 dan MobileNetV2) untuk klasifikasi kematangan buah naga.',
      'Aplikasi web Streamlit dengan dua mode input: unggah gambar atau scan langsung lewat kamera.',
      'RESTful API FastAPI dengan dokumentasi interaktif untuk integrasi dengan sistem lain.',
      'Siap deploy ke Streamlit Cloud dan Render.com melalui konfigurasi yang sudah disiapkan.',
    ],
    tags: ['Machine Learning', 'Computer Vision', 'Web Application', 'Python', 'CNN', 'FastAPI'],
    imageUrl: '/project-buah-naga.svg',
    ratio: 1.6,
    tone: '#ec2f7b',
    sourceUrl: 'https://github.com/Fadilraflians/App-buah-naga',
  },
  {
    title: 'SPACIO – Smart Meeting Room Booking System',
    subtitle: 'Digitized Smart Meeting Room Reservation Platform for InJourney Airports',
    date: 'Agustus 2025',
    description: 'Platform digital manajemen reservasi ruang rapat pintar yang dikembangkan saat magang di InJourney Airports. Dilengkapi ketersediaan ruang real-time, manajemen jadwal, dan otomatisasi alur kerja internal.',
    fullDescription: 'SPACIO adalah sistem reservasi ruang rapat berbasis web yang dirancang dan dikembangkan saat magang di PT Angkasa Pura Indonesia (InJourney Airports). Aplikasi ini mengotomatiskan alur kerja pemesanan ruangan rapat internal yang sebelumnya dilakukan secara manual, menyediakan visibilitas jadwal real-time, manajemen kapasitas ruangan, serta notifikasi reservasi.',
    keyHighlights: [
      'Pengembangan backend RESTful API menggunakan FastAPI dan arsitektur database MySQL.',
      'Fitur visibilitas status ketersediaan ruang rapat secara real-time dan terintegrasi.',
      'Sistem autentikasi peran pengguna (User Umum & Admin Ruangan Korporat).',
      'Mengurangi hambatan alur kerja pemesanan ruang rapat di kantor pusat InJourney Airports.',
    ],
    tags: ['Web Application', 'FastAPI', 'MySQL', 'InJourney Airports', 'Workflow Automation'],
    imageUrl: '/spacio-project.png',
    ratio: 1.917,
    focus: '0% 50%',
    tone: '#3d9be0',
    sourceUrl: 'https://github.com/Fadilraflians/Aplikasi-meeting-ai',
  },
  {
    title: 'E-Commerce Web Platform',
    subtitle: 'Platform Toko Online Responsif & Manajemen Transaksi Digital',
    date: 'Januari 2025',
    description: 'Aplikasi web toko online responsif yang menyediakan alur belanja intuitif, kustomisasi produk, serta manajemen transaksi digital yang aman.',
    fullDescription: 'Platform e-commerce modern berbasis React yang menyediakan antarmuka pengguna responsif, katalog produk dinamis, filter kategori, alur keranjang belanja (cart system), serta integrasi antarmuka pembayaran digital.',
    keyHighlights: [
      'Komponen antarmuka modern yang cepat dan responsif dengan React & TailwindCSS.',
      'Pengelolaan state keranjang belanja dan kalkulasi pajak/diskon otomatis.',
      'Manajemen transaksi dan validasi formulir checkout pengguna secara konsisten.',
    ],
    tags: ['React', 'Web Application', 'UI/UX Design', 'Cart System'],
    imageUrl: '/project-ecommerce.jpg',
    ratio: 1.5,
    focus: '50% 18%',
    tone: '#d8a878',
    sourceUrl: 'https://github.com/Fadilraflians/Aplikasi-E-Commers',
  },
  {
    title: 'Duit-flow Mobile App',
    subtitle: 'Personal Finance Tracking & Budget Planning Mobile Application',
    date: 'November 2024',
    description: 'Aplikasi manajemen keuangan pribadi berbasis mobile untuk mencatat pengeluaran harian, memantau arus kas, dan mengoptimalkan perencanaan anggaran keuangan.',
    fullDescription: 'Aplikasi mobile manajemen keuangan pribadi yang membantu pengguna mencatat alokasi keuangan harian, memantau arus kas pemasukan dan pengeluaran, serta memberikan visualisasi grafik analitis keuangan harian dan bulanan.',
    keyHighlights: [
      'Pencatatan transaksi harian dengan pengkategorian pintar dan pencarian kilat.',
      'Visualisasi grafik arus kas bulanan dan pemantauan batas anggaran (budget alert).',
      'Desain antarmuka seluler intuitif yang memberikan pengalaman pengguna yang cepat.',
    ],
    tags: ['Mobile App', 'Finance Tracking', 'Product Design', 'Analytics'],
    imageUrl: '/project-duitflow.jpg',
    ratio: 1.5,
    focus: '50% 70%',
    tone: '#c07a3c',
    liveUrl: 'https://apps-duitflow.vercel.app',
    sourceUrl: 'https://github.com/Fadilraflians/Apps-Duitflow',
  },
  {
    title: 'Warungin Digitalization App',
    subtitle: 'Sistem Pemesanan Digital & Digitalisasi UMKM Kuliner',
    date: 'Oktober 2024',
    description: 'Sistem alur pemesanan digital untuk pemilik UMKM dan warung makan lokal guna mempermudah pencatatan pesanan dan meningkatkan efisiensi pelayanan pelanggan.',
    fullDescription: 'Solusi digitalisasi alur pemesanan untuk usaha warung makan lokal dan UMKM. Aplikasi ini membantu pemilik usaha mencatat pesanan pelanggan, memantau antrean pesanan di dapur, dan mencetak rekapitulasi harian secara otomatis.',
    keyHighlights: [
      'Manajemen menu digital dan alur pemesanan antrean tanpa kertas (paperless).',
      'Optimasi kecepatan pencatatan pesanan kasir dan integrasi status antrean.',
      'Rekapitulasi laporan keuangan dan omzet harian otomatis untuk pemilik UMKM.',
    ],
    tags: ['System & UMKM', 'Digitalization', 'Ordering System', 'Workflow'],
    imageUrl: '/project-warungin.jpg',
    ratio: 1.333,
    focus: '50% 42%',
    tone: '#5fa84a',
    sourceUrl: 'https://github.com/FairX/warungin',
  },
];

const categories = ['Semua Proyek', 'Web Application', 'Game Development', 'AI Agent', 'Machine Learning', 'Mobile App', 'System & UMKM'];

const ProjectsSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('Semua Proyek');
  const [activeProjectModal, setActiveProjectModal] = useState<Project | null>(null);

  const filteredProjects = selectedCategory === 'Semua Proyek'
    ? projectsData
    : projectsData.filter((p) => p.tags.some((tag) => tag.toLowerCase().includes(selectedCategory.toLowerCase())));

  return (
    <section id="projects" className="pj-section relative z-10 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 xl:px-12">
        
        {/* Section Header */}
        <div className="pj-head">
          <h2 className="pj-title">
            <span className="pj-title-a">Proyek</span>{' '}
            <span className="pj-title-b">Pilihan</span>
          </h2>
          <p className="pj-intro">
            Dari game balap 3D dan kantor agen AI sampai klasifikasi buah naga. Geser untuk berkeliling, klik untuk membuka.
          </p>
        </div>

        {/* Category Filter Buttons */}
        <div className="pj-filters" role="group" aria-label="Filter kategori proyek">
          {categories.map((cat) => {
            const count = cat === 'Semua Proyek'
              ? projectsData.length
              : projectsData.filter((p) => p.tags.some((tag) => tag.toLowerCase().includes(cat.toLowerCase()))).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={active}
                className={`pj-filter${active ? ' is-active' : ''}`}
              >
                <span>{cat}</span>
                <b>{String(count).padStart(2, '0')}</b>
              </button>
            );
          })}
        </div>
      </div>

      <ProjectShowcase
        key={selectedCategory}
        projects={filteredProjects}
        onOpenDetail={setActiveProjectModal}
      />

      {/* Project Detail Lightbox Modal */}
      <ProjectDetailModal
        project={activeProjectModal}
        onClose={() => setActiveProjectModal(null)}
      />
    </section>
  );
};

export default ProjectsSection;
