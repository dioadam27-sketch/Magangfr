function doPost(e) {
  // GANTI FOLDER ID DI SINI JIKA BERUBAH
  var folderId = "1lUT38hpmvZlY4YawsssqJA-0a0_QenEH"; 
  
  try {
    var data = JSON.parse(e.postData.contents);
    var filename = data.filename;
    var mimeType = data.mimeType;
    var bytes = Utilities.base64Decode(data.bytes);
    var blob = Utilities.newBlob(bytes, mimeType, filename);
    
    var folder = DriveApp.getFolderById(folderId);
    var file = folder.createFile(blob);
    
    // Set permission to anyone with link can view (Optional, but recommended for public access)
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    return ContentService.createTextOutput(JSON.stringify({
      "success": true,
      "url": file.getUrl(),
      "name": file.getName()
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      "success": false,
      "message": error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput("InternSync File Upload API is Online");
}
