/*
  # Add Chart Pattern and SMC Modules

  1. New Tables
    - `chart_pattern_modules`
      - `id` (uuid, primary key)
      - `title` (text)
      - `description` (text)
      - `content` (text, JSON content blocks)
      - `cover_url` (text, optional)
      - `file_url` (text, optional)
      - `lock_from_page` (integer, default 0)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `smc_modules`
      - `id` (uuid, primary key)
      - `title` (text)
      - `description` (text)
      - `content` (text, JSON content blocks)
      - `cover_url` (text, optional)
      - `file_url` (text, optional)
      - `lock_from_page` (integer, default 0)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - No RLS enabled (as requested)
    - Direct access for all users

  3. Seed Data
    - Sample Chart Pattern modules
    - Sample SMC modules
*/

-- Create Chart Pattern Modules table
CREATE TABLE IF NOT EXISTS chart_pattern_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  content text NOT NULL DEFAULT '[]',
  cover_url text,
  file_url text,
  lock_from_page integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create SMC Modules table
CREATE TABLE IF NOT EXISTS smc_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  content text NOT NULL DEFAULT '[]',
  cover_url text,
  file_url text,
  lock_from_page integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create update triggers
CREATE OR REPLACE FUNCTION update_chart_pattern_modules_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_smc_modules_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_chart_pattern_modules_updated_at
  BEFORE UPDATE ON chart_pattern_modules
  FOR EACH ROW
  EXECUTE FUNCTION update_chart_pattern_modules_updated_at();

CREATE TRIGGER update_smc_modules_updated_at
  BEFORE UPDATE ON smc_modules
  FOR EACH ROW
  EXECUTE FUNCTION update_smc_modules_updated_at();

-- Seed Chart Pattern Modules (only if table is empty)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM chart_pattern_modules) THEN
    INSERT INTO chart_pattern_modules (title, description, content, lock_from_page) VALUES
    (
      'Chart Pattern Dasar',
      'Pelajari pola-pola chart dasar seperti Head & Shoulders, Double Top/Bottom, dan Triangle patterns',
      '[
        {
          "id": "block1",
          "type": "heading",
          "data": {
            "text": "Chart Pattern Fundamental",
            "level": 1,
            "alignment": "center",
            "color": "#1e293b"
          }
        },
        {
          "id": "block2",
          "type": "paragraph",
          "data": {
            "text": "Chart pattern adalah formasi harga yang terbentuk di grafik trading yang dapat membantu trader memprediksi pergerakan harga selanjutnya. Pola-pola ini terbentuk karena psikologi pasar dan perilaku trader yang berulang.",
            "alignment": "left",
            "color": "#475569"
          }
        },
        {
          "id": "block3",
          "type": "heading",
          "data": {
            "text": "Jenis-jenis Chart Pattern",
            "level": 2,
            "alignment": "left",
            "color": "#1e293b"
          }
        },
        {
          "id": "block4",
          "type": "list",
          "data": {
            "items": [
              "Head and Shoulders - Pola reversal yang sangat kuat",
              "Double Top/Bottom - Konfirmasi level support/resistance",
              "Triangle Pattern - Continuation atau reversal pattern",
              "Flag and Pennant - Pola continuation setelah trend kuat",
              "Wedge Pattern - Rising dan falling wedge"
            ],
            "style": "unordered",
            "alignment": "left",
            "color": "#475569"
          }
        },
        {
          "id": "block5",
          "type": "paragraph",
          "data": {
            "text": "Setiap pattern memiliki karakteristik dan cara trading yang berbeda. Penting untuk memahami volume, timeframe, dan konfirmasi breakout sebelum mengambil posisi.",
            "alignment": "left",
            "color": "#475569"
          }
        }
      ]',
      2
    ),
    (
      'Advanced Chart Patterns',
      'Pola chart advanced seperti Harmonic Patterns, Gartley, Butterfly, dan teknik analisis pattern yang lebih kompleks',
      '[
        {
          "id": "block1",
          "type": "heading",
          "data": {
            "text": "Advanced Chart Patterns",
            "level": 1,
            "alignment": "center",
            "color": "#1e293b"
          }
        },
        {
          "id": "block2",
          "type": "paragraph",
          "data": {
            "text": "Pattern advanced memerlukan pemahaman yang lebih mendalam tentang struktur pasar dan fibonacci retracement. Pattern ini memberikan entry point yang sangat presisi.",
            "alignment": "left",
            "color": "#475569"
          }
        },
        {
          "id": "block3",
          "type": "heading",
          "data": {
            "text": "Harmonic Patterns",
            "level": 2,
            "alignment": "left",
            "color": "#1e293b"
          }
        },
        {
          "id": "block4",
          "type": "list",
          "data": {
            "items": [
              "Gartley Pattern - 78.6% retracement dengan target 38.2%",
              "Butterfly Pattern - 127% extension dengan entry di 78.6%",
              "Bat Pattern - 88.6% retracement untuk entry point",
              "Crab Pattern - 161.8% extension dengan tight stop loss"
            ],
            "style": "unordered",
            "alignment": "left",
            "color": "#475569"
          }
        }
      ]',
      1
    ),
    (
      'Pattern Recognition Training',
      'Latihan mengenali pattern di real chart dengan berbagai timeframe dan kondisi market',
      '[
        {
          "id": "block1",
          "type": "heading",
          "data": {
            "text": "Pattern Recognition Training",
            "level": 1,
            "alignment": "center",
            "color": "#1e293b"
          }
        },
        {
          "id": "block2",
          "type": "paragraph",
          "data": {
            "text": "Kemampuan mengenali pattern dengan cepat dan akurat adalah skill yang harus diasah terus menerus. Training ini akan membantu Anda mengidentifikasi pattern di berbagai kondisi market.",
            "alignment": "left",
            "color": "#475569"
          }
        }
      ]',
      0
    );
  END IF;
END $$;

-- Seed SMC Modules (only if table is empty)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM smc_modules) THEN
    INSERT INTO smc_modules (title, description, content, lock_from_page) VALUES
    (
      'SMC Fundamentals',
      'Dasar-dasar Smart Money Concept: Market Structure, Order Blocks, dan Fair Value Gaps',
      '[
        {
          "id": "block1",
          "type": "heading",
          "data": {
            "text": "Smart Money Concept Fundamentals",
            "level": 1,
            "alignment": "center",
            "color": "#1e293b"
          }
        },
        {
          "id": "block2",
          "type": "paragraph",
          "data": {
            "text": "Smart Money Concept (SMC) adalah metodologi trading yang berfokus pada mengikuti jejak institutional traders atau smart money. Konsep ini membantu retail trader memahami bagaimana big players bergerak di market.",
            "alignment": "left",
            "color": "#475569"
          }
        },
        {
          "id": "block3",
          "type": "heading",
          "data": {
            "text": "Komponen Utama SMC",
            "level": 2,
            "alignment": "left",
            "color": "#1e293b"
          }
        },
        {
          "id": "block4",
          "type": "list",
          "data": {
            "items": [
              "Market Structure - Higher Highs, Higher Lows, Lower Highs, Lower Lows",
              "Order Blocks - Area dimana institutional order ditempatkan",
              "Fair Value Gaps (FVG) - Gap yang harus diisi oleh price",
              "Liquidity Zones - Area dimana stop loss retail trader berada",
              "Break of Structure (BOS) - Konfirmasi perubahan trend"
            ],
            "style": "unordered",
            "alignment": "left",
            "color": "#475569"
          }
        },
        {
          "id": "block5",
          "type": "paragraph",
          "data": {
            "text": "Memahami konsep-konsep ini akan membantu Anda trading dengan perspektif institutional dan meningkatkan win rate secara signifikan.",
            "alignment": "left",
            "color": "#475569"
          }
        }
      ]',
      2
    ),
    (
      'Order Blocks & FVG Strategy',
      'Strategi trading menggunakan Order Blocks dan Fair Value Gaps untuk entry point yang presisi',
      '[
        {
          "id": "block1",
          "type": "heading",
          "data": {
            "text": "Order Blocks & Fair Value Gaps",
            "level": 1,
            "alignment": "center",
            "color": "#1e293b"
          }
        },
        {
          "id": "block2",
          "type": "paragraph",
          "data": {
            "text": "Order Blocks adalah area di chart dimana institutional traders menempatkan order besar mereka. Fair Value Gaps adalah area kosong di chart yang cenderung diisi kembali oleh price action.",
            "alignment": "left",
            "color": "#475569"
          }
        },
        {
          "id": "block3",
          "type": "heading",
          "data": {
            "text": "Cara Mengidentifikasi Order Blocks",
            "level": 2,
            "alignment": "left",
            "color": "#1e293b"
          }
        },
        {
          "id": "block4",
          "type": "list",
          "data": {
            "items": [
              "Cari candle dengan body besar dan volume tinggi",
              "Perhatikan area sebelum pergerakan impulsive",
              "Identifikasi level yang ditinggalkan dengan cepat",
              "Konfirmasi dengan struktur market yang valid"
            ],
            "style": "unordered",
            "alignment": "left",
            "color": "#475569"
          }
        }
      ]',
      1
    ),
    (
      'Liquidity Hunt Strategy',
      'Memahami bagaimana smart money hunt liquidity retail trader dan cara memanfaatkannya',
      '[
        {
          "id": "block1",
          "type": "heading",
          "data": {
            "text": "Liquidity Hunt Strategy",
            "level": 1,
            "alignment": "center",
            "color": "#1e293b"
          }
        },
        {
          "id": "block2",
          "type": "paragraph",
          "data": {
            "text": "Smart money sering melakukan liquidity hunt dengan menggerakkan price ke area dimana retail trader menempatkan stop loss, kemudian reverse arah untuk melanjutkan trend sebenarnya.",
            "alignment": "left",
            "color": "#475569"
          }
        },
        {
          "id": "block3",
          "type": "heading",
          "data": {
            "text": "Tanda-tanda Liquidity Hunt",
            "level": 2,
            "alignment": "left",
            "color": "#1e293b"
          }
        },
        {
          "id": "block4",
          "type": "list",
          "data": {
            "items": [
              "Spike ke level support/resistance dengan volume tinggi",
              "Immediate reversal setelah menyentuh level kunci",
              "Wick panjang yang menunjukkan rejection",
              "Break false dari level penting"
            ],
            "style": "unordered",
            "alignment": "left",
            "color": "#475569"
          }
        }
      ]',
      0
    );
  END IF;
END $$;