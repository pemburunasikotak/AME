const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'ARUS Marine Engineering API',
    version: '1.0.0',
    description:
      'REST API untuk autentikasi & profil user, riwayat kalkulasi, proyek terintegrasi, katalog mesin kapal, dan pesan kontak menggunakan Express.js + MySQL.'
  },
  servers: [
    {
      url: 'http://localhost:4000',
      description: 'Local Backend Server'
    },
    {
      url: 'http://localhost:5173',
      description: 'Frontend Vite Dev Proxy'
    }
  ],
  tags: [
    { name: 'System', description: 'Health check & status koneksi MySQL' },
    { name: 'Auth & Profile', description: 'Registrasi, login, dan profil user (tabel users)' },
    { name: 'History', description: 'Riwayat kalkulasi pengguna' },
    { name: 'Integrated Projects', description: 'Proyek tersimpan modul Integrated Calculation' },
    { name: 'Engine Catalog', description: 'Katalog mesin penggerak kapal' },
    { name: 'Calculation Engines', description: 'Dokumen & dataset kalkulasi yang disajikan dari backend' },
    { name: 'Calculations', description: 'Endpoint komputasi teknik perkapalan server-side' },
    { name: 'Payments', description: 'Transaksi QRIS & status paket pengguna' },
    { name: 'Contact', description: 'Pesan kontak pengguna' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      UserProfile: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          email: { type: 'string', format: 'email', example: 'engineer@arus.marine' },
          name: { type: 'string', example: 'ARUS Engineer' },
          role: { type: 'string', example: 'Naval Architect / Marine Engineer' },
          company: { type: 'string', nullable: true, example: 'ITS Marine Hydrodynamics' },
          phone: { type: 'string', nullable: true, example: '+628123456789' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Invalid credentials' }
        }
      }
    }
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['System'],
        summary: 'Cek status API & koneksi MySQL',
        responses: {
          200: {
            description: 'Server dan MySQL aktif',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    database: { type: 'string', example: 'connected' },
                    timestamp: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/api/v1/auth/register': {
      post: {
        tags: ['Auth & Profile'],
        summary: 'Registrasi user baru ke tabel users',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  name: { type: 'string', example: 'Budi Santoso' },
                  email: { type: 'string', format: 'email', example: 'budi@shipyard.co.id' },
                  password: { type: 'string', minLength: 4, example: 'rahasia123' },
                  role: { type: 'string', example: 'Naval Architect / Marine Engineer' },
                  company: { type: 'string', example: 'PT Galangan Nusantara' },
                  phone: { type: 'string', example: '+628123456789' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Registrasi berhasil, mengembalikan data user & JWT token' },
          400: { description: 'Validasi gagal' },
          409: { description: 'Email sudah terdaftar' }
        }
      }
    },
    '/api/v1/auth/login': {
      post: {
        tags: ['Auth & Profile'],
        summary: 'Login user menggunakan email & password dari tabel users',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'engineer@arus.marine' },
                  password: { type: 'string', example: 'arus2026' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Login berhasil, mengembalikan profil user & JWT token' },
          401: { description: 'Email atau password salah' }
        }
      }
    },
    '/api/v1/auth/me': {
      get: {
        tags: ['Auth & Profile'],
        summary: 'Ambil profil user yang sedang login',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Profil user',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { user: { $ref: '#/components/schemas/UserProfile' } }
                }
              }
            }
          },
          401: { description: 'Token tidak valid atau belum login' }
        }
      },
      put: {
        tags: ['Auth & Profile'],
        summary: 'Perbarui profil user di tabel users',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'ARUS Lead Engineer' },
                  role: { type: 'string', example: 'Lead Naval Architect' },
                  company: { type: 'string', example: 'ITS Marine Hydrodynamics' },
                  phone: { type: 'string', example: '+628123456789' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Profil berhasil diperbarui' },
          400: { description: 'Nama wajib diisi' },
          401: { description: 'Unauthorized' }
        }
      }
    },
    '/api/v1/history': {
      get: {
        tags: ['History'],
        summary: 'Daftar riwayat kalkulasi milik user',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Berhasil mengambil daftar history' },
          401: { description: 'Unauthorized' }
        }
      },
      post: {
        tags: ['History'],
        summary: 'Simpan riwayat kalkulasi baru',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title', 'method'],
                properties: {
                  title: { type: 'string', example: 'Resistance & Extrapolation' },
                  method: { type: 'string', example: 'resistance' },
                  snapshot: { type: 'string', example: 'Saved calculation snapshot' },
                  payload: { type: 'object' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Riwayat berhasil disimpan' }
        }
      }
    },
    '/api/v1/history/{id}': {
      delete: {
        tags: ['History'],
        summary: 'Hapus satu riwayat kalkulasi',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          200: { description: 'Berhasil dihapus' },
          404: { description: 'Data tidak ditemukan' }
        }
      }
    },
    '/api/v1/projects': {
      get: {
        tags: ['Integrated Projects'],
        summary: 'Daftar proyek Integrated Calculation milik user',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Daftar proyek tersimpan' }
        }
      },
      post: {
        tags: ['Integrated Projects'],
        summary: 'Simpan atau perbarui proyek Integrated Calculation',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'workspace', 'fields'],
                properties: {
                  name: { type: 'string', example: 'Workboat 45m' },
                  schema: { type: 'string', example: 'arus.integrated.design.v21' },
                  workspace: { type: 'object' },
                  fields: { type: 'object' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Proyek berhasil disimpan' }
        }
      }
    },
    '/api/v1/projects/{id}': {
      delete: {
        tags: ['Integrated Projects'],
        summary: 'Hapus proyek tersimpan',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          200: { description: 'Proyek berhasil dihapus' },
          404: { description: 'Proyek tidak ditemukan' }
        }
      }
    },
    '/api/v1/catalog/engines': {
      get: {
        tags: ['Engine Catalog'],
        summary: 'Cari dan filter katalog mesin kapal dari MySQL',
        parameters: [
          { name: 'brand', in: 'query', required: false, schema: { type: 'string' }, example: 'Caterpillar' },
          { name: 'search', in: 'query', required: false, schema: { type: 'string' }, example: 'C12' },
          { name: 'limit', in: 'query', required: false, schema: { type: 'integer', default: 100 } }
        ],
        responses: {
          200: { description: 'Daftar katalog mesin dari database' }
        }
      }
    },
    '/api/v1/contact': {
      post: {
        tags: ['Contact'],
        summary: 'Kirim pesan ke tabel contact_messages',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'subject', 'message'],
                properties: {
                  name: { type: 'string', example: 'Engineer' },
                  email: { type: 'string', format: 'email', example: 'engineer@arus.marine' },
                  subject: { type: 'string', example: 'Pertanyaan Modul Propeller' },
                  message: { type: 'string', example: 'Mohon info terkait katalog mesin terbaru.' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Pesan berhasil disimpan' }
        }
      }
    },
    '/api/v1/engines': {
      get: {
        tags: ['Calculation Engines'],
        summary: 'Daftar metadata engine kalkulasi',
        responses: { 200: { description: 'Daftar metadata engine' } }
      }
    },
    '/api/v1/engines/{engineId}/document': {
      get: {
        tags: ['Calculation Engines'],
        summary: 'Ambil dokumen runtime engine hasil decode dari backend',
        parameters: [
          { name: 'engineId', in: 'path', required: true, schema: { type: 'string' }, example: 'resistance' }
        ],
        responses: {
          200: { description: 'HTML dokumen engine dari backend' },
          404: { description: 'Engine tidak ditemukan' }
        }
      }
    },
    '/api/v1/engines/integrated/bundle': {
      get: {
        tags: ['Calculation Engines'],
        summary: 'Ambil dataset Integrated Calculation (katalog mesin, extra-m, preliminary-mp, engines) dari backend',
        responses: { 200: { description: 'Bundle dataset integrated calculation' } }
      }
    },
    '/api/v1/calculate/sfoc': {
      post: {
        tags: ['Calculations'],
        summary: 'Hitung estimasi SFOC mesin pada fraksi beban tertentu',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  engineId: { type: 'string', example: 'ER_CAT_C12_OLD_A254_1800' },
                  loadFraction: { type: 'number', example: 0.85 }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Hasil perhitungan SFOC' } }
      }
    },
    '/api/v1/calculate/cavitation': {
      post: {
        tags: ['Calculations'],
        summary: 'Evaluasi kavitasi propeller (Burrill 5% & Keller minimum EAR)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['thrustN', 'diameterM', 'rpm'],
                properties: {
                  thrustN: { type: 'number', example: 85000 },
                  diameterM: { type: 'number', example: 2.4 },
                  rpm: { type: 'number', example: 320 },
                  ear: { type: 'number', example: 0.55 },
                  z: { type: 'integer', example: 4 },
                  depthM: { type: 'number', example: 3.0 },
                  vaMs: { type: 'number', example: 6.0 }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Hasil evaluasi kavitasi' } }
      }
    },
    '/api/v1/calculate/resistance-base': {
      post: {
        tags: ['Calculations'],
        summary: 'Hitung parameter hidrostatik dasar, Froude, Reynolds, dan gesekan ITTC-1957',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['lwlM', 'beamM', 'draftM', 'speedKnots'],
                properties: {
                  lwlM: { type: 'number', example: 45 },
                  beamM: { type: 'number', example: 9.5 },
                  draftM: { type: 'number', example: 3.2 },
                  cb: { type: 'number', example: 0.62 },
                  speedKnots: { type: 'number', example: 12.5 }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Hasil perhitungan dasar tahanan' } }
      }
    },
    '/api/v1/calculate/propulsion': {
      post: {
        tags: ['Calculations'],
        summary: 'Estimasi interaksi propulsi (wake fraction w, thrust deduction t, hull efficiency)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  cb: { type: 'number', example: 0.65 },
                  propellerCount: { type: 'integer', example: 1 }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Hasil interaksi propulsi' } }
      }
    },
    '/api/v1/payments': {
      get: {
        tags: ['Payments'],
        summary: 'Daftar transaksi QRIS & paket aktif pengguna',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Daftar transaksi pembayaran' } }
      }
    },
    '/api/v1/payments/qris': {
      post: {
        tags: ['Payments'],
        summary: 'Buat invoice pembayaran QRIS baru',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  planName: { type: 'string', example: 'ARUS Pro Engineer (Monthly)' },
                  amountIdr: { type: 'integer', example: 150000 }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Invoice QRIS dibuat' } }
      }
    },
    '/api/v1/payments/{id}/invoice': {
      get: {
        tags: ['Payments'],
        summary: 'Ambil rincian invoice lengkap dan payload QRIS dinamis',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: { 200: { description: 'Data invoice dan QR code QRIS' } }
      }
    },
    '/api/v1/payments/{id}/confirm': {
      post: {
        tags: ['Payments'],
        summary: 'Konfirmasi status pembayaran QRIS menjadi paid',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: { 200: { description: 'Pembayaran dikonfirmasi' } }
      }
    }
  }
};

export default swaggerSpec;
