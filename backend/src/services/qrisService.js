import QRCode from 'qrcode';

function crc16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function tlv(tag, value) {
  const s = String(value ?? '');
  const len = String(s.length).padStart(2, '0');
  return tag + len + s;
}

export function buildQrisPayload({
  amount,
  qrisRef,
  merchantName = 'ARUS MARINE ENG',
  nmid = 'ID1020260982736',
  city = 'JAKARTA PUSAT',
  postalCode = '10110'
}) {
  const maiSub =
    tlv('00', 'ID.CO.QRIS.WWW') +
    tlv('01', nmid) +
    tlv('02', '03');

  const addSub = tlv('01', qrisRef);

  let raw =
    tlv('00', '01') +
    tlv('01', '12') +
    tlv('26', maiSub) +
    tlv('52', '5734') +
    tlv('53', '360') +
    tlv('54', String(Math.round(amount))) +
    tlv('58', 'ID') +
    tlv('59', merchantName.slice(0, 25)) +
    tlv('60', city.slice(0, 15)) +
    tlv('61', postalCode.slice(0, 10)) +
    tlv('62', addSub) +
    '6304';

  const check = crc16(raw);
  return raw + check;
}

export async function generateQrCodeDataUrl(payload) {
  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: 'M',
    margin: 2,
    scale: 8,
    color: {
      dark: '#0f172a',
      light: '#ffffff'
    }
  });
}

export async function formatInvoiceData(payment, user) {
  const amount = Number(payment.amount_idr || payment.amountIdr || 150000);
  const qrisRef = payment.qris_reference || payment.qrisReference || `ARUS-QRIS-${payment.id}`;
  const invNumber =
    payment.invoice_number ||
    payment.invoiceNumber ||
    `INV/ARUS/2026/${String(payment.id).padStart(5, '0')}`;

  const qrisPayload =
    payment.qr_string ||
    payment.qrString ||
    buildQrisPayload({ amount, qrisRef });

  const qrDataUrl = await generateQrCodeDataUrl(qrisPayload);

  const createdAt = payment.created_at || payment.createdAt || new Date().toISOString();
  const expiresAt =
    payment.expires_at ||
    payment.expiresAt ||
    new Date(new Date(createdAt).getTime() + 30 * 60 * 1000).toISOString();

  return {
    id: payment.id,
    invoiceNumber: invNumber,
    qrisReference: qrisRef,
    planName: payment.plan_name || payment.planName,
    amountIdr: amount,
    status: payment.status,
    createdAt,
    expiresAt,
    paidAt: payment.paid_at || payment.paidAt || null,
    merchant: {
      name: 'PT ARUS MARITIM ENJINIRING',
      brand: 'ARUS Marine Engineering Studio',
      nmid: 'ID1020260982736',
      acquirer: 'Bank Indonesia / ASPI (QRIS MPM Dinamis)',
      address: 'Gedung R&D Kampus Maritim, Jl. Kelautan No. 45, Jakarta Pusat 10110',
      supportEmail: 'billing@arus.marine'
    },
    customer: {
      id: user?.id || 1,
      name: user?.name || 'Naval Architect User',
      email: user?.email || 'engineer@arus.marine',
      company: user?.company || 'Marine Engineering Consultant',
      phone: user?.phone || '+62 812-3456-7890'
    },
    items: [
      {
        id: 1,
        name: payment.plan_name || payment.planName,
        description:
          'Akses Penuh Semua Modul: Resistance, Propulsion Interaction, Propeller Selection & Performance, 3D CAD Propeller Geometry, Integrated Design Engine',
        qty: 1,
        unitPrice: amount,
        total: amount
      }
    ],
    subtotal: amount,
    discount: 0,
    tax: 0,
    total: amount,
    qris: {
      string: qrisPayload,
      qrCodeDataUrl: qrDataUrl,
      instructions: [
        'Buka aplikasi mobile banking (BCA, Mandiri, BRI, BNI, Permata, dll) atau dompet digital (GoPay, OVO, DANA, ShopeePay, LinkAja).',
        'Pilih menu Bayar / Scan QRIS.',
        'Arahkan kamera ponsel Anda ke kode QRIS di bawah.',
        `Periksa detail transaksi: Merchant "ARUS MARINE ENG" & Nominal Rp ${amount.toLocaleString('id-ID')}.`,
        'Masukkan PIN transaksi Anda untuk menyelesaikan pembayaran.'
      ]
    }
  };
}
