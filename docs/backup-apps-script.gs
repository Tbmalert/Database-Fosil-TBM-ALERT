/**
 * Backup bulanan spreadsheet DATABASE FOSIL TBM ALERT.
 *
 * Cara pasang (sekali saja):
 * 1. Buka spreadsheet asli → Extensions/ Ekstensi → Apps Script.
 * 2. Hapus isi editor, tempel seluruh file ini.
 * 3. Isi SPREADSHEET_ID dan FOLDER_ID di bawah.
 *    - SPREADSHEET_ID: bagian antara /d/ dan /edit pada URL spreadsheet.
 *    - FOLDER_ID: buka folder Google Drive tujuan backup, lihat URL
 *      drive.google.com/drive/folders/<FOLDER_ID>.
 * 4. Simpan (Ctrl+S), lalu jalankan fungsi `backupBulanan` sekali:
 *    pilih fungsi di dropdown → Run → izinkan akses.
 * 5. Pasang pemicu bulanan: ikon jam (Triggers) → Add Trigger
 *    - Function: backupBulanan
 *    - Event source: Time-driven
 *    - Type: Month timer
 *    - Day of month: 1
 *    - Time: 2am–3am
 *    - Save.
 *
 * Menyimpan 12 salinan terakhir; yang lebih lama dipindah ke Trash.
 */

var SPREADSHEET_ID = 'ISI_SPREADSHEET_ID_DI_SINI';
var FOLDER_ID = 'ISI_FOLDER_ID_BACKUP_DI_SINI';
var SIMPAN = 12;
var AWALAN = 'DATABASE FOSIL backup ';

function backupBulanan() {
  var file = DriveApp.getFileById(SPREADSHEET_ID);
  var folder = DriveApp.getFolderById(FOLDER_ID);
  var bulan = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');
  var nama = AWALAN + bulan;

  // Lewati kalau backup bulan ini sudah ada.
  var adaBulanIni = folder.getFilesByName(nama);
  if (adaBulanIni.hasNext()) {
    Logger.log('Backup bulan ini sudah ada: ' + nama);
    return;
  }

  file.makeCopy(nama, folder);

  // Simpan hanya SIMPAN salinan terbaru.
  var iter = folder.getFiles();
  var daftar = [];
  while (iter.hasNext()) {
    var f = iter.next();
    if (f.getName().indexOf(AWALAN) === 0) daftar.push(f);
  }
  daftar.sort(function (a, b) { return b.getDateCreated() - a.getDateCreated(); });
  for (var i = SIMPAN; i < daftar.length; i++) daftar[i].setTrashed(true);

  Logger.log('Backup selesai: ' + nama + ' (' + daftar.length + ' salinan)');
}
