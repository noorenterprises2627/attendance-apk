import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { Geolocation } from '@capacitor/geolocation';

window.CapNative = {
  async scan() {
    try { await BarcodeScanner.requestPermissions(); } catch (e) {}
    const { barcodes } = await BarcodeScanner.scan();
    return (barcodes && barcodes.length) ? barcodes[0].rawValue : null;
  },
  async gps() {
    try {
      await Geolocation.requestPermissions();
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
      return { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: Math.round(pos.coords.accuracy || 0) };
    } catch (e) { return null; }
  }
};
