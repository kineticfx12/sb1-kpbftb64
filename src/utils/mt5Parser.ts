import * as XLSX from 'xlsx';

export interface MT5Deal {
  time: string;
  deal_id?: string;
  symbol?: string;
  type: string;
  direction?: string;
  volume?: number;
  price?: number;
  order_id?: string;
  commission?: number;
  fee?: number;
  swap?: number;
  profit: number;
  balance: number;
  comment?: string;
}

export interface MT5Order {
  open_time: string;
  order_id: string;
  symbol: string;
  type: string;
  volume: string;
  price: string;
  sl?: number;
  tp?: number;
  time?: string;
  state?: string;
  comment?: string;
}

export interface MT5Position {
  position_id: string;
  symbol: string;
  type: string;
  open_time: string;
  close_time?: string;
  volume: number;
  open_price?: number;
  close_price?: number;
  sl?: number;
  tp?: number;
  profit: number;
  pips: number;
  kfp: number;
  commission?: number;
  swap?: number;
  comment?: string;
}

export interface MT5Trade {
  date: string;
  time: string;
  symbol: string;
  type: string;
  lot_size: number;
  entry_price?: number;
  sl?: number;
  tp?: number;
  profit: number;
  pips: number;
  kfp: number;
  balance: number;
  rr?: number;
  commission?: number;
  swap?: number;
  position_id?: string;
  close_time?: string;
  close_price?: number;
}

export interface ParseResult {
  success: boolean;
  trades: MT5Trade[];
  deals?: MT5Deal[];
  orders?: MT5Order[];
  positions?: MT5Position[];
  summary: {
    totalTrades: number;
    winTrades: number;
    lossTrades: number;
    totalProfit: number;
    totalLoss: number;
    winRate: number;
  };
  errors: string[];
}

export const mt5Parser = {
  parseHTML(htmlContent: string): ParseResult {
    const result: ParseResult = {
      success: false,
      trades: [],
      summary: {
        totalTrades: 0,
        winTrades: 0,
        lossTrades: 0,
        totalProfit: 0,
        totalLoss: 0,
        winRate: 0,
      },
      errors: [],
    };

    try {
      console.log('Starting HTML parse...');
      console.log('HTML length:', htmlContent.length);
      console.log('HTML preview:', htmlContent.substring(0, 1000));

      // Try multiple parsing methods
      let doc: Document;

      try {
        const parser = new DOMParser();
        doc = parser.parseFromString(htmlContent, 'text/html');
      } catch (e) {
        console.error('DOMParser failed:', e);
        // Try alternative parsing
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlContent;
        doc = document.implementation.createHTMLDocument('temp');
        doc.body.innerHTML = tempDiv.innerHTML;
      }

      // Look for tables with different selectors
      let tables = doc.querySelectorAll('table');

      if (tables.length === 0) {
        // Try case-insensitive search
        const allElements = doc.querySelectorAll('*');
        const tableElements: Element[] = [];
        allElements.forEach(el => {
          if (el.tagName.toLowerCase() === 'table') {
            tableElements.push(el);
          }
        });
        tables = tableElements.length > 0 ? tableElements as any : tables;
      }

      if (tables.length === 0) {
        console.error('No tables found');
        console.log('Document body:', doc.body?.innerHTML?.substring(0, 500));
        result.errors.push('Tidak ditemukan table dalam file HTML. File HTML ini mungkin kosong atau format tidak sesuai. Pastikan Anda export dengan format "Report" > "HTML" dari MT5.');
        return result;
      }

      console.log('Found', tables.length, 'tables in HTML');
      let tradesFound = false;

      tables.forEach((table, tableIndex) => {
        console.log(`Processing table ${tableIndex + 1}`);
        const rows = table.querySelectorAll('tr');
        console.log(`  Found ${rows.length} rows`);

        if (rows.length === 0) {
          console.log('  No rows in table, skipping');
          return;
        }

        let headerFound = false;
        let headerRowIndex = -1;

        rows.forEach((row, index) => {
          const cells = row.querySelectorAll('th, td');

          if (!headerFound) {
            const headerText = Array.from(cells).map(c => c.textContent?.toLowerCase() || '').join(' ');
            if (headerText.includes('time') || headerText.includes('deal') || headerText.includes('symbol') || headerText.includes('type') || headerText.includes('order') || headerText.includes('ticket')) {
              headerFound = true;
              headerRowIndex = index;
              console.log('  Header row found at index:', index, 'content:', headerText);
              return;
            }
          }

          if (headerFound && index > headerRowIndex) {
            const tdCells = row.querySelectorAll('td');
            if (tdCells.length < 3) return;

            try {
              const trade = this.parseTradeRow(tdCells);
              if (trade) {
                console.log('  Parsed trade:', trade);
                result.trades.push(trade);
                tradesFound = true;

                if (trade.profit > 0) {
                  result.summary.winTrades++;
                  result.summary.totalProfit += trade.profit;
                } else if (trade.profit < 0) {
                  result.summary.lossTrades++;
                  result.summary.totalLoss += Math.abs(trade.profit);
                }
              }
            } catch (error) {
              console.warn('Error parsing row:', error);
            }
          }
        });

        // If no header found, try parsing all rows
        if (!headerFound && rows.length > 0) {
          console.log('  No header found, trying to parse all rows');
          rows.forEach((row, index) => {
            const tdCells = row.querySelectorAll('td');
            if (tdCells.length < 3) return;

            try {
              const trade = this.parseTradeRow(tdCells);
              if (trade) {
                console.log('  Parsed trade (no header):', trade);
                result.trades.push(trade);
                tradesFound = true;

                if (trade.profit > 0) {
                  result.summary.winTrades++;
                  result.summary.totalProfit += trade.profit;
                } else if (trade.profit < 0) {
                  result.summary.lossTrades++;
                  result.summary.totalLoss += Math.abs(trade.profit);
                }
              }
            } catch (error) {
              console.warn('Error parsing row:', error);
            }
          });
        }
      });

      if (!tradesFound) {
        result.errors.push('Tidak ada data trading yang valid ditemukan dalam file. Pastikan file HTML berisi history trading (bukan summary report).');
        return result;
      }

      result.summary.totalTrades = result.trades.length;
      result.summary.winRate = result.summary.totalTrades > 0
        ? (result.summary.winTrades / result.summary.totalTrades) * 100
        : 0;

      console.log('Parse result:', result);
      result.success = true;
    } catch (error) {
      result.errors.push(`Error parsing HTML: ${(error as Error).message}`);
      console.error('Parse error:', error);
    }

    return result;
  },

  parseTradeRow(cells: NodeListOf<Element>): MT5Trade | null {
    try {
      const cellTexts = Array.from(cells).map(cell => cell.textContent?.trim() || '');
      console.log('Parsing row cells:', cellTexts);

      const dateMatch = cellTexts.find(text =>
        /\d{4}\.\d{2}\.\d{2}/.test(text) ||
        /\d{4}-\d{2}-\d{2}/.test(text) ||
        /\d{4}\/\d{2}\/\d{2}/.test(text)
      );
      const timeMatch = cellTexts.find(text => /\d{2}:\d{2}/.test(text));

      let symbol = '';
      let type = '';
      let lotSize = 0;
      let entryPrice = 0;
      let sl = 0;
      let tp = 0;
      let profit = 0;
      let balance = 0;

      cellTexts.forEach((text, idx) => {
        if (text.match(/^[A-Z]{6}$|^[A-Z]{3}USD$|^USD[A-Z]{3}$|^[A-Z]{3}[A-Z]{3}$/)) {
          symbol = text;
        }

        const lowerText = text.toLowerCase();
        if (lowerText === 'buy' || lowerText === 'sell' || lowerText === 'buy limit' || lowerText === 'sell limit' || lowerText === 'buy stop' || lowerText === 'sell stop') {
          type = lowerText.includes('buy') ? 'Buy' : 'Sell';
        }

        const cleanText = text.replace(/[\s,]/g, '');
        const numValue = parseFloat(cleanText);

        if (!isNaN(numValue)) {
          if (numValue > 0 && numValue < 100 && lotSize === 0 && !text.includes('.') && text.length < 5) {
            lotSize = numValue;
          } else if ((text.includes('.') && numValue > 0 && numValue < 100) && lotSize === 0) {
            lotSize = numValue;
          } else if (numValue > 0.0001 && numValue < 1000000 && text.includes('.') && entryPrice === 0) {
            entryPrice = numValue;
          } else if ((cleanText.startsWith('-') || cleanText.startsWith('+') || text.includes('-') || idx > cellTexts.length - 3) && profit === 0) {
            profit = numValue;
          } else if (numValue > 100 && balance === 0) {
            balance = numValue;
          }
        }
      });

      if (!dateMatch) {
        console.log('No date found, skipping row');
        return null;
      }

      if (!symbol) {
        const possibleSymbols = cellTexts.filter(t => t.length >= 6 && /^[A-Z]+$/.test(t));
        if (possibleSymbols.length > 0) {
          symbol = possibleSymbols[0];
        }
      }

      if (!type) {
        console.log('No type found, skipping row');
        return null;
      }

      if (profit === 0 && !cellTexts.some(t => t.includes('0.00'))) {
        console.log('No profit found, skipping row');
        return null;
      }

      const formattedDate = dateMatch.replace(/[.\/]/g, '-');
      const time = timeMatch || '00:00';

      const pips = this.calculatePips(profit, lotSize, symbol);

      return {
        date: formattedDate,
        time,
        symbol: symbol || 'UNKNOWN',
        type,
        lot_size: lotSize || 0.01,
        entry_price: entryPrice || undefined,
        sl: sl || undefined,
        tp: tp || undefined,
        profit,
        pips,
        balance: balance || 0,
      };
    } catch (error) {
      console.error('Error parsing trade row:', error);
      return null;
    }
  },

  calculatePips(profit: number, lotSize: number, symbol: string): number {
    if (lotSize === 0) return 0;

    const isJPYPair = symbol.includes('JPY');
    const pipValue = isJPYPair ? 0.01 : 0.0001;

    const contractSize = 100000;
    const estimatedPips = profit / (lotSize * contractSize * pipValue);

    return Math.round(estimatedPips * 10) / 10;
  },

  calculatePipsFromPrice(openPrice: number, closePrice: number, type: string, symbol: string, profit: number, lot?: number): number {
    // For XAUUSD variants (XAUUSDm, XAUUSDc, XAUUSD): 1 pip = 0.1 price movement
    // Example: 3649.06 -> 3646.76 = |3649.06 - 3646.76| / 0.1 = 2.30 / 0.1 = 23 pips
    // Formula: ABSOLUTE difference / 0.1, then apply sign based on profit
    // VALIDATION: Cross-check with lot size and profit to ensure accuracy

    if (!openPrice || !closePrice) return 0;

    const normalizedSymbol = symbol.toUpperCase();

    // ONLY calculate pips for XAUUSD variants
    const isGold = normalizedSymbol.includes('XAUUSD') ||
                   normalizedSymbol === 'XAUUSDM' ||
                   normalizedSymbol === 'XAUUSDC' ||
                   normalizedSymbol.includes('XAU');

    if (isGold) {
      // XAUUSD: 1 pip = 0.1
      const pipValue = 0.1;
      const pipPerLotUSD = 10; // 1 pip per 1 lot = $10

      let pips = 0;

      // Calculate pips based on type
      if (type.toLowerCase() === 'buy') {
        pips = (closePrice - openPrice) / pipValue;
      } else if (type.toLowerCase() === 'sell') {
        pips = (openPrice - closePrice) / pipValue;
      }

      // VALIDATION: Cross-check with profit and lot if available
      if (lot && lot > 0) {
        // Estimated profit based on pips calculation
        // Formula: pips * lot * (pipPerLotUSD / 10)
        // Example: 23 pips * 0.10 lot * 1 = 23 * 0.1 * 1 = 2.3
        const estimatedProfit = pips * lot * (pipPerLotUSD / 10);

        // Check if sign needs correction
        // If actual profit is positive but estimated profit is negative, flip pips
        if (profit > 0 && estimatedProfit < 0) {
          pips = Math.abs(pips);
          console.log('[PIPS VALIDATION] Corrected to positive:', pips);
        }
        // If actual profit is negative but estimated profit is positive, flip pips
        if (profit < 0 && estimatedProfit > 0) {
          pips = -Math.abs(pips);
          console.log('[PIPS VALIDATION] Corrected to negative:', pips);
        }

        // Log validation for debugging
        const profitDiff = Math.abs(estimatedProfit - profit);
        const profitDiffPercent = profit !== 0 ? (profitDiff / Math.abs(profit)) * 100 : 0;

        if (profitDiffPercent > 10) {
          console.warn('[PIPS VALIDATION] Large discrepancy detected:', {
            symbol,
            type,
            openPrice,
            closePrice,
            lot,
            actualProfit: profit.toFixed(2),
            estimatedProfit: estimatedProfit.toFixed(2),
            difference: profitDiff.toFixed(2),
            differencePercent: profitDiffPercent.toFixed(1) + '%',
            calculatedPips: pips.toFixed(2)
          });
        }
      } else {
        // No lot available, apply sign based on profit only
        if (profit < 0) {
          pips = -Math.abs(pips);
        } else {
          pips = Math.abs(pips);
        }
      }

      return parseFloat(pips.toFixed(2));
    } else {
      // For non-XAUUSD pairs, return 0 (we ignore other pairs as requested)
      return 0;
    }
  },

  calculateKFP(profit: number, pips: number): number {
    // KFP (Kinetic Family Points) calculation for winning trades only
    // Formula: 10 pips = 1 KFP point
    // Example: 100 pips = 10 points, 450 pips = 45 points
    if (profit > 0) {
      return Math.floor(Math.abs(pips) / 10);
    }
    return 0;
  },

  parseXML(xmlContent: string): ParseResult {
    const result: ParseResult = {
      success: false,
      trades: [],
      summary: {
        totalTrades: 0,
        winTrades: 0,
        lossTrades: 0,
        totalProfit: 0,
        totalLoss: 0,
        winRate: 0,
      },
      errors: [],
    };

    try {
      console.log('[XML Parser] Starting XML parse...');
      console.log('[XML Parser] Content length:', xmlContent.length);
      console.log('[XML Parser] Content preview:', xmlContent.substring(0, 500));

      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');

      const parserError = xmlDoc.querySelector('parsererror');
      if (parserError) {
        console.error('[XML Parser] Parse error:', parserError.textContent);
        result.errors.push('File XML tidak valid atau corrupt');
        return result;
      }

      const deals = xmlDoc.querySelectorAll('Deal, Row, deal, row, Trade, trade');
      console.log('[XML Parser] Found', deals.length, 'deals/rows in XML');

      if (deals.length === 0) {
        console.log('[XML Parser] Trying alternative selectors...');
        const allElements = xmlDoc.getElementsByTagName('*');
        console.log('[XML Parser] Total elements:', allElements.length);
        for (let i = 0; i < Math.min(10, allElements.length); i++) {
          console.log('[XML Parser] Element', i, ':', allElements[i].tagName);
        }
        result.errors.push('Tidak ditemukan data deals dalam file XML. Format file mungkin tidak didukung.');
        return result;
      }

      let parsedCount = 0;
      deals.forEach((deal, index) => {
        try {
          const trade = this.parseXMLDeal(deal);
          if (trade) {
            result.trades.push(trade);
            parsedCount++;

            if (trade.profit > 0) {
              result.summary.winTrades++;
              result.summary.totalProfit += trade.profit;
            } else if (trade.profit < 0) {
              result.summary.lossTrades++;
              result.summary.totalLoss += Math.abs(trade.profit);
            }
          }
        } catch (error) {
          console.warn('[XML Parser] Error parsing deal', index, ':', error);
        }
      });

      console.log('[XML Parser] Successfully parsed', parsedCount, 'out of', deals.length, 'deals');

      if (result.trades.length === 0) {
        result.errors.push('Tidak ada data trading yang valid ditemukan dalam file XML');
        return result;
      }

      result.summary.totalTrades = result.trades.length;
      result.summary.winRate = result.summary.totalTrades > 0
        ? (result.summary.winTrades / result.summary.totalTrades) * 100
        : 0;

      console.log('[XML Parser] Parse successful:', result.summary);
      result.success = true;
    } catch (error) {
      const errorMsg = `Error parsing XML: ${(error as Error).message}`;
      result.errors.push(errorMsg);
      console.error('[XML Parser] Exception:', error);
    }

    return result;
  },

  parseXMLDeal(deal: Element): MT5Trade | null {
    try {
      const getAttr = (name: string) => deal.getAttribute(name) || '';
      const getChild = (name: string) => {
        const child = deal.querySelector(name);
        return child?.textContent?.trim() || child?.getAttribute('value') || '';
      };

      const timeOpen = getAttr('Time') || getAttr('time') || getChild('Time') || getChild('time');
      const symbol = getAttr('Symbol') || getAttr('symbol') || getChild('Symbol') || getChild('symbol');
      const type = getAttr('Action') || getAttr('Type') || getAttr('action') || getAttr('type') || getChild('Action') || getChild('Type');
      const volume = getAttr('Volume') || getAttr('volume') || getChild('Volume') || getChild('volume');
      const priceOpen = getAttr('Price') || getAttr('price') || getAttr('PriceOpen') || getChild('Price') || getChild('price');
      const priceClose = getAttr('PriceClose') || getAttr('priceclose') || getChild('PriceClose');
      const sl = getAttr('SL') || getAttr('sl') || getAttr('StopLoss') || getChild('SL');
      const tp = getAttr('TP') || getAttr('tp') || getAttr('TakeProfit') || getChild('TP');
      const profit = getAttr('Profit') || getAttr('profit') || getChild('Profit') || getChild('profit');
      const swap = getAttr('Swap') || getAttr('swap') || getChild('Swap');
      const commission = getAttr('Commission') || getAttr('commission') || getChild('Commission');
      const balance = getAttr('Balance') || getAttr('balance') || getChild('Balance') || getChild('balance');

      console.log('[XML Deal Parser] Raw values:', {
        timeOpen, symbol, type, volume, priceOpen, profit
      });

      if (!timeOpen && !symbol && !type) {
        return null;
      }

      if (!symbol || !type) {
        console.log('[XML Deal Parser] Missing required fields - symbol:', symbol, 'type:', type);
        return null;
      }

      const dateTimeParts = timeOpen.split(' ');
      const date = dateTimeParts[0] ? dateTimeParts[0].replace(/[.\\/]/g, '-') : new Date().toISOString().split('T')[0];
      const timeStr = dateTimeParts[1] || '00:00';

      const typeLower = type.toLowerCase();
      const tradeType = (typeLower.includes('buy') || typeLower === 'in') ? 'Buy' :
                       (typeLower.includes('sell') || typeLower === 'out') ? 'Sell' : '';

      if (!tradeType) {
        console.log('[XML Deal Parser] Invalid trade type:', type);
        return null;
      }

      const volumeNum = parseFloat(volume) || 0;
      const lotSize = volumeNum > 0 ? volumeNum : 0.01;
      const profitValue = parseFloat(profit) || 0;
      const pips = this.calculatePips(profitValue, lotSize, symbol);

      const trade = {
        date,
        time: timeStr,
        symbol,
        type: tradeType,
        lot_size: lotSize,
        entry_price: parseFloat(priceOpen) || parseFloat(priceClose) || undefined,
        sl: parseFloat(sl) || undefined,
        tp: parseFloat(tp) || undefined,
        profit: profitValue,
        pips,
        balance: parseFloat(balance) || 0,
        commission: parseFloat(commission) || undefined,
        swap: parseFloat(swap) || undefined,
        close_price: parseFloat(priceClose) || undefined,
      };

      console.log('[XML Deal Parser] Parsed trade:', trade);
      return trade;
    } catch (error) {
      console.error('[XML Deal Parser] Error:', error);
      return null;
    }
  },

  parseXLSX(file: File): Promise<ParseResult> {
    return new Promise((resolve) => {
      const result: ParseResult = {
        success: false,
        trades: [],
        summary: {
          totalTrades: 0,
          winTrades: 0,
          lossTrades: 0,
          totalProfit: 0,
          totalLoss: 0,
          winRate: 0,
        },
        errors: [],
      };

      try {
        console.log('[XLSX Parser] Starting XLSX parse for file:', file.name);
        const reader = new FileReader();

        reader.onload = (e) => {
          try {
            console.log('[XLSX Parser] File loaded, parsing...');
            const data = new Uint8Array(e.target?.result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: 'array' });

            console.log('[XLSX Parser] Workbook sheets:', workbook.SheetNames);

            if (workbook.SheetNames.length === 0) {
              console.error('[XLSX Parser] No sheets found');
              result.errors.push('File XLSX kosong, tidak ada sheet');
              resolve(result);
              return;
            }

            const sheetName = workbook.SheetNames[0];
            console.log('[XLSX Parser] Using sheet:', sheetName);
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

            console.log('[XLSX Parser] Total rows:', jsonData.length);
            console.log('[XLSX Parser] === FIRST 10 ROWS DEBUG ===');
            jsonData.slice(0, 10).forEach((row: any, idx: number) => {
              console.log(`  Row ${idx}:`, row);
            });
            console.log('[XLSX Parser] === END DEBUG ===');

            let headerRowIndex = -1;
            const rows = jsonData as any[][];

            rows.forEach((row, index) => {
              if (headerRowIndex === -1) {
                const rowStr = row.join(' ').toLowerCase();
                if (rowStr.includes('time') || rowStr.includes('position') || rowStr.includes('symbol') || rowStr.includes('type') || rowStr.includes('volume') || rowStr.includes('price')) {
                  headerRowIndex = index;
                  console.log('[XLSX Parser] ✓ Header found at row:', index);
                  console.log('[XLSX Parser] Header content:', row);
                  return;
                }
              }

              if (headerRowIndex >= 0 && index > headerRowIndex) {
                try {
                  const trade = this.parseXLSXRow(row);
                  if (trade) {
                    if (result.trades.length < 3) {
                      console.log(`[XLSX Parser] ✓ Trade ${result.trades.length + 1}:`, {
                        symbol: trade.symbol,
                        type: trade.type,
                        profit: trade.profit,
                        lot: trade.lot_size
                      });
                    }
                    result.trades.push(trade);

                    if (trade.profit > 0) {
                      result.summary.winTrades++;
                      result.summary.totalProfit += trade.profit;
                    } else if (trade.profit < 0) {
                      result.summary.lossTrades++;
                      result.summary.totalLoss += Math.abs(trade.profit);
                    }
                  }
                } catch (error) {
                  if (index <= headerRowIndex + 3) {
                    console.warn('[XLSX Parser] ✗ Error row', index, ':', error);
                  }
                }
              }
            });

            console.log('[XLSX Parser] Successfully parsed', result.trades.length, 'trades');

            if (result.trades.length === 0 && headerRowIndex === -1) {
              console.log('[XLSX Parser] No header found, trying to parse all rows as data...');

              rows.forEach((row, index) => {
                if (index < 10) {
                  try {
                    const trade = this.parseXLSXRow(row);
                    if (trade) {
                      result.trades.push(trade);

                      if (trade.profit > 0) {
                        result.summary.winTrades++;
                        result.summary.totalProfit += trade.profit;
                      } else if (trade.profit < 0) {
                        result.summary.lossTrades++;
                        result.summary.totalLoss += Math.abs(trade.profit);
                      }
                    }
                  } catch (error) {
                    console.warn('[XLSX Parser] Error parsing row', index, ':', error);
                  }
                }
              });

              console.log('[XLSX Parser] Parsed without header:', result.trades.length, 'trades');
            }

            if (result.trades.length === 0) {
              console.error('[XLSX Parser] No valid trades found');
              result.errors.push('Tidak ada data trading yang valid ditemukan dalam file XLSX');
              resolve(result);
              return;
            }

            result.summary.totalTrades = result.trades.length;
            result.summary.winRate = result.summary.totalTrades > 0
              ? (result.summary.winTrades / result.summary.totalTrades) * 100
              : 0;

            console.log('[XLSX Parser] Parse successful:', result.summary);
            result.success = true;
            resolve(result);
          } catch (error) {
            const errorMsg = `Error parsing XLSX: ${(error as Error).message}`;
            console.error('[XLSX Parser] Exception:', error);
            result.errors.push(errorMsg);
            resolve(result);
          }
        };

        reader.onerror = () => {
          console.error('[XLSX Parser] FileReader error');
          result.errors.push('Gagal membaca file XLSX');
          resolve(result);
        };

        reader.readAsArrayBuffer(file);
      } catch (error) {
        const errorMsg = `Error reading XLSX file: ${(error as Error).message}`;
        console.error('[XLSX Parser] Exception reading file:', error);
        result.errors.push(errorMsg);
        resolve(result);
      }
    });
  },

  parseXLSXRow(row: any[]): MT5Trade | null {
    try {
      if (!row || row.length < 7) {
        return null;
      }

      // MT5 XLSX Format (fixed column positions):
      // A(0): Time Open
      // B(1): Position ID
      // C(2): Symbol
      // D(3): Type (sell/buy/in/out)
      // E(4): Volume
      // F(5): Price Open
      // G(6): S/L
      // H(7): T/P
      // I(8): Time Close
      // J(9): Price Close
      // K(10): Commission
      // L(11): Swap
      // M(12): Profit
      // N(13): Balance (may contain text like "Minus adjustment")

      const timeOpen = String(row[0] || '').trim();
      const position = String(row[1] || '').trim();
      const symbol = String(row[2] || '').trim();
      const typeRaw = String(row[3] || '').toLowerCase().trim();

      // Skip rows without symbol or type
      if (!symbol || !typeRaw || symbol.toLowerCase() === 'symbol') {
        return null;
      }

      // Parse type
      let type = 'Buy';
      if (typeRaw === 'sell' || typeRaw === 'out') {
        type = 'Sell';
      }

      // Parse numeric values
      const parseNum = (val: any): number => {
        if (val === null || val === undefined || val === '') return 0;
        const str = String(val).replace(/[\s,]/g, '');
        const num = parseFloat(str);
        return isNaN(num) ? 0 : num;
      };

      const volume = parseNum(row[4]);
      const priceOpen = parseNum(row[5]);
      const sl = parseNum(row[6]);
      const tp = parseNum(row[7]);
      const timeClose = String(row[8] || '').trim();
      const priceClose = parseNum(row[9]);
      const commission = parseNum(row[10]);
      const swap = parseNum(row[11]);
      const profit = parseNum(row[12]);

      // Parse balance (column N) - may contain text or number
      let balance = 0;
      const balanceRaw = row[13];
      if (balanceRaw !== null && balanceRaw !== undefined) {
        const balanceStr = String(balanceRaw).trim();
        // Extract number from strings like "307,01 4/-20.99/[328.05]"
        const balanceMatch = balanceStr.match(/([\d,]+\.?\d*)/);
        if (balanceMatch) {
          balance = parseNum(balanceMatch[1]);
        }
      }

      // Parse date and time
      const dateTimeParts = timeOpen.split(' ');
      let date = '';
      let time = '';

      if (dateTimeParts.length >= 2) {
        date = dateTimeParts[0].replace(/[.\/]/g, '-');
        time = dateTimeParts[1];
      } else if (dateTimeParts.length === 1 && /\d{4}/.test(dateTimeParts[0])) {
        date = dateTimeParts[0].replace(/[.\/]/g, '-');
        time = '00:00:00';
      } else {
        // Skip invalid rows
        return null;
      }

      const lotSize = volume > 0 ? volume : 0.01;

      // Calculate pips from price movement if available, otherwise use profit-based calculation
      let pips = 0;
      if (priceOpen > 0 && priceClose > 0) {
        // Pass lot size for validation
        pips = this.calculatePipsFromPrice(priceOpen, priceClose, type, symbol, profit, lotSize);
      } else {
        pips = this.calculatePips(profit, lotSize, symbol);
      }

      // Calculate KFP (Kinetic Family Points)
      const kfp = this.calculateKFP(profit, pips);

      const trade: MT5Trade = {
        date,
        time,
        symbol,
        type,
        lot_size: lotSize,
        entry_price: priceOpen > 0 ? priceOpen : undefined,
        sl: sl > 0 ? sl : undefined,
        tp: tp > 0 ? tp : undefined,
        profit,
        pips,
        kfp,
        balance,
        commission: commission !== 0 ? commission : undefined,
        swap: swap !== 0 ? swap : undefined,
        position_id: position || undefined,
        close_time: timeClose || undefined,
        close_price: priceClose > 0 ? priceClose : undefined,
        rr: undefined,
      };

      return trade;
    } catch (error) {
      console.error('[XLSX Row Parser] Error:', error);
      return null;
    }
  },

  validateFile(file: File): { isValid: boolean; error?: string } {
    const validExtensions = ['.html', '.htm', '.xml', '.xlsx', '.xls'];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));

    if (!validExtensions.includes(fileExtension)) {
      return { isValid: false, error: 'File harus berformat HTML, XML, atau XLSX' };
    }

    // Support up to 1MB files
    const maxSize = 1 * 1024 * 1024; // 1MB
    if (file.size > maxSize) {
      return { isValid: false, error: 'Ukuran file maksimal 1MB' };
    }

    if (file.size === 0) {
      return { isValid: false, error: 'File kosong, tidak ada data untuk diproses' };
    }

    return { isValid: true };
  },

  readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const content = e.target?.result as string;
        resolve(content);
      };

      reader.onerror = () => {
        reject(new Error('Gagal membaca file'));
      };

      reader.readAsText(file);
    });
  },

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  // Helper function to detect if a sheet is Positions based on headers
  isPositionsSheet(headers: any[]): boolean {
    const headerStr = headers.map(h => String(h || '').toLowerCase().trim()).join(' ');

    // Positions sheet MUST have: "Position" column and "Profit" column
    // Positions sheet MUST NOT have: "State", "Direction", "Deal", "Balance" columns (these are from Orders/Deals)
    const hasPosition = headerStr.includes('position');
    const hasProfit = headerStr.includes('profit');

    // Exclude Orders sheet (has "State" column)
    const hasState = headerStr.includes('state');

    // Exclude Deals sheet (has "Direction", "Deal", "Balance" columns)
    const hasDirection = headerStr.includes('direction');
    const hasDeal = headerStr.includes('deal');
    const hasBalance = headerStr.includes('balance');

    const isPositions = hasPosition && hasProfit && !hasState && !hasDirection && !hasDeal && !hasBalance;

    console.log('[Sheet Detection]', {
      hasPosition,
      hasProfit,
      hasState,
      hasDirection,
      hasDeal,
      hasBalance,
      isPositions
    });

    return isPositions;
  },

  parseXLSXMultiSheet(file: File): Promise<ParseResult> {
    return new Promise((resolve) => {
      const result: ParseResult = {
        success: false,
        trades: [],
        deals: [],
        orders: [],
        positions: [],
        summary: {
          totalTrades: 0,
          winTrades: 0,
          lossTrades: 0,
          totalProfit: 0,
          totalLoss: 0,
          winRate: 0,
        },
        errors: [],
      };

      try {
        console.log('[XLSX Multi-Sheet] Starting parse for:', file.name);
        console.log('[XLSX Multi-Sheet] ⚠️ ONLY reading "Positions" sheet, ignoring Deals and Orders');
        const reader = new FileReader();

        reader.onload = (e) => {
          try {
            const data = new Uint8Array(e.target?.result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: 'array' });

            console.log('[XLSX Multi-Sheet] Available sheets:', workbook.SheetNames);

            // ✅ SMART DETECTION BERDASARKAN STRUKTUR KOLOM:
            // Cari sheet yang memiliki struktur Positions (Time, Position, Symbol, Type, Volume, etc.)
            let positionsSheetName: string | undefined;

            for (const sheetName of workbook.SheetNames) {
              const worksheet = workbook.Sheets[sheetName];
              const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

              // Cari header row (biasanya row pertama atau kedua)
              let headerRow: any[] = [];
              for (let i = 0; i < Math.min(5, jsonData.length); i++) {
                const row = jsonData[i];
                if (row && row.length > 0) {
                  const firstCell = String(row[0] || '').toLowerCase();
                  if (firstCell.includes('time') || firstCell.includes('open')) {
                    headerRow = row;
                    break;
                  }
                }
              }

              if (headerRow.length === 0 && jsonData.length > 0) {
                headerRow = jsonData[0];
              }

              console.log(`[XLSX Multi-Sheet] Checking sheet "${sheetName}":`, headerRow);

              // Check if this is Positions sheet
              if (this.isPositionsSheet(headerRow)) {
                positionsSheetName = sheetName;
                console.log(`[XLSX Multi-Sheet] ✅ FOUND Positions sheet: "${sheetName}"`);
                break;
              } else {
                console.log(`[XLSX Multi-Sheet] ❌ Sheet "${sheetName}" is NOT Positions (skipped)`);
              }
            }

            if (!positionsSheetName) {
              console.error('[XLSX Multi-Sheet] ❌ Sheet "Positions" tidak ditemukan!');
              result.errors.push(`Sheet "Positions" tidak ditemukan. File harus memiliki sheet dengan kolom: Time, Position, Symbol, Type, Volume, Price, Profit`);
              resolve(result);
              return;
            }

            // ✅ HANYA PARSE SHEET POSITIONS
            const worksheet = workbook.Sheets[positionsSheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

            result.positions = this.parsePositionsSheet(jsonData);

            // Calculate summary HANYA dari Positions
            result.positions.forEach(pos => {
              if (pos.profit > 0) {
                result.summary.winTrades++;
                result.summary.totalProfit += pos.profit;
              } else if (pos.profit < 0) {
                result.summary.lossTrades++;
                result.summary.totalLoss += Math.abs(pos.profit);
              }
            });

            result.summary.totalTrades = result.positions.length;
            console.log('[XLSX Multi-Sheet] ========================================');
            console.log(`[XLSX Multi-Sheet] ✅ SUCCESS: Positions parsed: ${result.positions.length} trades`);
            console.log(`[XLSX Multi-Sheet] 🚫 Deals sheet: IGNORED (not processed)`);
            console.log(`[XLSX Multi-Sheet] 🚫 Orders sheet: IGNORED (not processed)`);
            console.log('[XLSX Multi-Sheet] ========================================');

            if (result.positions && result.positions.length > 0) {
              result.success = true;
              result.summary.winRate = result.summary.totalTrades > 0
                ? (result.summary.winTrades / result.summary.totalTrades) * 100
                : 0;
            } else {
              result.errors.push('Tidak ada data positions yang valid ditemukan dalam sheet "Positions".');
            }

            resolve(result);
          } catch (error) {
            result.errors.push(`Error: ${(error as Error).message}`);
            resolve(result);
          }
        };

        reader.readAsArrayBuffer(file);
      } catch (error) {
        result.errors.push(`Error: ${(error as Error).message}`);
        resolve(result);
      }
    });
  },

  parseDealsSheet(rows: any[][]): MT5Deal[] {
    const deals: MT5Deal[] = [];
    let headerIndex = -1;

    rows.forEach((row, index) => {
      if (headerIndex === -1 && row.join(' ').toLowerCase().includes('time')) {
        headerIndex = index;
        return;
      }

      if (headerIndex >= 0 && index > headerIndex && row.length >= 5) {
        try {
          const parseNum = (val: any) => {
            const num = parseFloat(String(val || '').replace(/[\s,]/g, ''));
            return isNaN(num) ? 0 : num;
          };

          deals.push({
            time: String(row[0] || '').trim(),
            deal_id: String(row[1] || '').trim(),
            symbol: String(row[2] || '').trim(),
            type: String(row[3] || '').trim(),
            direction: String(row[4] || '').trim(),
            volume: parseNum(row[5]),
            price: parseNum(row[6]),
            order_id: String(row[7] || '').trim(),
            commission: parseNum(row[8]),
            fee: parseNum(row[9]),
            swap: parseNum(row[10]),
            profit: parseNum(row[11]),
            balance: parseNum(row[12]),
            comment: String(row[13] || '').trim(),
          });
        } catch (e) {}
      }
    });

    return deals;
  },

  parseOrdersSheet(rows: any[][]): MT5Order[] {
    const orders: MT5Order[] = [];
    let headerIndex = -1;

    rows.forEach((row, index) => {
      if (headerIndex === -1 && row.join(' ').toLowerCase().includes('time')) {
        headerIndex = index;
        return;
      }

      if (headerIndex >= 0 && index > headerIndex && row.length >= 5) {
        try {
          const parseNum = (val: any) => {
            const num = parseFloat(String(val || '').replace(/[\s,]/g, ''));
            return isNaN(num) ? 0 : num;
          };

          orders.push({
            open_time: String(row[0] || '').trim(),
            order_id: String(row[1] || '').trim(),
            symbol: String(row[2] || '').trim(),
            type: String(row[3] || '').trim(),
            volume: String(row[4] || '').trim(),
            price: String(row[5] || '').trim(),
            sl: parseNum(row[6]),
            tp: parseNum(row[7]),
            time: String(row[8] || '').trim(),
            state: String(row[9] || '').trim(),
            comment: String(row[10] || '').trim(),
          });
        } catch (e) {}
      }
    });

    return orders;
  },

  parsePositionsSheet(rows: any[][]): MT5Position[] {
    const positions: MT5Position[] = [];
    let headerIndex = -1;

    console.log('[parsePositionsSheet] Total rows:', rows.length);

    rows.forEach((row, index) => {
      if (headerIndex === -1 && row.join(' ').toLowerCase().includes('time')) {
        headerIndex = index;
        console.log('[parsePositionsSheet] Header found at index:', headerIndex);
        console.log('[parsePositionsSheet] Header row:', row);
        return;
      }

      if (headerIndex >= 0 && index > headerIndex && row.length >= 5) {
        try {
          const parseNum = (val: any) => {
            const num = parseFloat(String(val || '').replace(/[\s,]/g, ''));
            return isNaN(num) ? 0 : num;
          };

          const symbol = String(row[2] || '').trim();
          const typeRaw = String(row[3] || '').toLowerCase();
          const volume = parseNum(row[4]);
          const profit = parseNum(row[12]);

          if (!symbol || symbol.toLowerCase() === 'symbol') return;

          const type = typeRaw.includes('buy') ? 'Buy' : 'Sell';

          // Parse S/L, T/P, and prices - handle 0 values properly
          const slValue = parseNum(row[6]);
          const tpValue = parseNum(row[7]);
          const openPriceValue = parseNum(row[5]);
          const closePriceValue = parseNum(row[9]);
          const commissionValue = parseNum(row[10]);
          const swapValue = parseNum(row[11]);

          // Calculate pips from price movement if available, otherwise use profit-based calculation
          let pips = 0;
          if (openPriceValue > 0 && closePriceValue > 0) {
            // Pass volume (lot) for validation
            pips = this.calculatePipsFromPrice(openPriceValue, closePriceValue, type, symbol, profit, volume);
          } else {
            pips = this.calculatePips(profit, volume, symbol);
          }

          // Calculate KFP (Kinetic Family Points)
          const kfp = this.calculateKFP(profit, pips);

          // Debug first 5 rows with detailed calculation
          if (positions.length < 5) {
            const absDiff = Math.abs(openPriceValue - closePriceValue);

            console.log(`[XAUUSD PIPS] Row ${index}:`, {
              symbol,
              type,
              openPrice: openPriceValue.toFixed(5),
              closePrice: closePriceValue.toFixed(5),
              '|open-close|': absDiff.toFixed(5),
              'ABS/0.1': (absDiff / 0.1).toFixed(2),
              profit: profit.toFixed(2),
              'profit sign': profit >= 0 ? '+' : '-',
              'RESULT pips': pips,
              'RESULT kfp': kfp
            });
          }

          positions.push({
            position_id: String(row[1] || '').trim(),
            symbol,
            type,
            open_time: String(row[0] || '').trim(),
            close_time: String(row[8] || '').trim() || undefined,
            volume,
            open_price: openPriceValue !== 0 ? openPriceValue : undefined,
            close_price: closePriceValue !== 0 ? closePriceValue : undefined,
            sl: slValue !== 0 ? slValue : undefined,
            tp: tpValue !== 0 ? tpValue : undefined,
            profit,
            pips,
            kfp,
            commission: commissionValue !== 0 ? commissionValue : undefined,
            swap: swapValue !== 0 ? swapValue : undefined,
          });
        } catch (e) {}
      }
    });

    return positions;
  },
};
