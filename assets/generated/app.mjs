(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key2 of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key2) && key2 !== except)
          __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // frontend/components/QRCode/QRMode.js
  var require_QRMode = __commonJS({
    "frontend/components/QRCode/QRMode.js"(exports, module) {
      module.exports = {
        MODE_NUMBER: 1 << 0,
        MODE_ALPHA_NUM: 1 << 1,
        MODE_8BIT_BYTE: 1 << 2,
        MODE_KANJI: 1 << 3
      };
    }
  });

  // frontend/components/QRCode/QR8bitByte.js
  var require_QR8bitByte = __commonJS({
    "frontend/components/QRCode/QR8bitByte.js"(exports, module) {
      var QRMode = require_QRMode();
      function QR8bitByte(data) {
        this.mode = QRMode.MODE_8BIT_BYTE;
        this.data = data;
      }
      QR8bitByte.prototype = {
        getLength: function() {
          return this.data.length;
        },
        write: function(buffer) {
          for (var i = 0; i < this.data.length; i++) {
            buffer.put(this.data.charCodeAt(i), 8);
          }
        }
      };
      module.exports = QR8bitByte;
    }
  });

  // frontend/components/QRCode/QRMath.js
  var require_QRMath = __commonJS({
    "frontend/components/QRCode/QRMath.js"(exports, module) {
      var QRMath = {
        glog: function(n) {
          if (n < 1) {
            throw new Error("glog(" + n + ")");
          }
          return QRMath.LOG_TABLE[n];
        },
        gexp: function(n) {
          while (n < 0) {
            n += 255;
          }
          while (n >= 256) {
            n -= 255;
          }
          return QRMath.EXP_TABLE[n];
        },
        EXP_TABLE: new Array(256),
        LOG_TABLE: new Array(256)
      };
      for (i = 0; i < 8; i++) {
        QRMath.EXP_TABLE[i] = 1 << i;
      }
      var i;
      for (i = 8; i < 256; i++) {
        QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4] ^ QRMath.EXP_TABLE[i - 5] ^ QRMath.EXP_TABLE[i - 6] ^ QRMath.EXP_TABLE[i - 8];
      }
      var i;
      for (i = 0; i < 255; i++) {
        QRMath.LOG_TABLE[QRMath.EXP_TABLE[i]] = i;
      }
      var i;
      module.exports = QRMath;
    }
  });

  // frontend/components/QRCode/QRPolynomial.js
  var require_QRPolynomial = __commonJS({
    "frontend/components/QRCode/QRPolynomial.js"(exports, module) {
      var QRMath = require_QRMath();
      function QRPolynomial(num, shift) {
        if (num.length === void 0) {
          throw new Error(num.length + "/" + shift);
        }
        var offset = 0;
        while (offset < num.length && num[offset] === 0) {
          offset++;
        }
        this.num = new Array(num.length - offset + shift);
        for (var i = 0; i < num.length - offset; i++) {
          this.num[i] = num[i + offset];
        }
      }
      QRPolynomial.prototype = {
        get: function(index) {
          return this.num[index];
        },
        getLength: function() {
          return this.num.length;
        },
        multiply: function(e) {
          var num = new Array(this.getLength() + e.getLength() - 1);
          for (var i = 0; i < this.getLength(); i++) {
            for (var j = 0; j < e.getLength(); j++) {
              num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i)) + QRMath.glog(e.get(j)));
            }
          }
          return new QRPolynomial(num, 0);
        },
        mod: function(e) {
          if (this.getLength() - e.getLength() < 0) {
            return this;
          }
          var ratio = QRMath.glog(this.get(0)) - QRMath.glog(e.get(0));
          var num = new Array(this.getLength());
          for (var i = 0; i < this.getLength(); i++) {
            num[i] = this.get(i);
          }
          for (var x = 0; x < e.getLength(); x++) {
            num[x] ^= QRMath.gexp(QRMath.glog(e.get(x)) + ratio);
          }
          return new QRPolynomial(num, 0).mod(e);
        }
      };
      module.exports = QRPolynomial;
    }
  });

  // frontend/components/QRCode/QRMaskPattern.js
  var require_QRMaskPattern = __commonJS({
    "frontend/components/QRCode/QRMaskPattern.js"(exports, module) {
      module.exports = {
        PATTERN000: 0,
        PATTERN001: 1,
        PATTERN010: 2,
        PATTERN011: 3,
        PATTERN100: 4,
        PATTERN101: 5,
        PATTERN110: 6,
        PATTERN111: 7
      };
    }
  });

  // frontend/components/QRCode/QRUtil.js
  var require_QRUtil = __commonJS({
    "frontend/components/QRCode/QRUtil.js"(exports, module) {
      var QRMode = require_QRMode();
      var QRPolynomial = require_QRPolynomial();
      var QRMath = require_QRMath();
      var QRMaskPattern = require_QRMaskPattern();
      var QRUtil = {
        PATTERN_POSITION_TABLE: [
          [],
          [6, 18],
          [6, 22],
          [6, 26],
          [6, 30],
          [6, 34],
          [6, 22, 38],
          [6, 24, 42],
          [6, 26, 46],
          [6, 28, 50],
          [6, 30, 54],
          [6, 32, 58],
          [6, 34, 62],
          [6, 26, 46, 66],
          [6, 26, 48, 70],
          [6, 26, 50, 74],
          [6, 30, 54, 78],
          [6, 30, 56, 82],
          [6, 30, 58, 86],
          [6, 34, 62, 90],
          [6, 28, 50, 72, 94],
          [6, 26, 50, 74, 98],
          [6, 30, 54, 78, 102],
          [6, 28, 54, 80, 106],
          [6, 32, 58, 84, 110],
          [6, 30, 58, 86, 114],
          [6, 34, 62, 90, 118],
          [6, 26, 50, 74, 98, 122],
          [6, 30, 54, 78, 102, 126],
          [6, 26, 52, 78, 104, 130],
          [6, 30, 56, 82, 108, 134],
          [6, 34, 60, 86, 112, 138],
          [6, 30, 58, 86, 114, 142],
          [6, 34, 62, 90, 118, 146],
          [6, 30, 54, 78, 102, 126, 150],
          [6, 24, 50, 76, 102, 128, 154],
          [6, 28, 54, 80, 106, 132, 158],
          [6, 32, 58, 84, 110, 136, 162],
          [6, 26, 54, 82, 110, 138, 166],
          [6, 30, 58, 86, 114, 142, 170]
        ],
        G15: 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0,
        G18: 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0,
        G15_MASK: 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1,
        getBCHTypeInfo: function(data) {
          var d = data << 10;
          while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= QRUtil.G15 << QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15);
          }
          return (data << 10 | d) ^ QRUtil.G15_MASK;
        },
        getBCHTypeNumber: function(data) {
          var d = data << 12;
          while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= QRUtil.G18 << QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18);
          }
          return data << 12 | d;
        },
        getBCHDigit: function(data) {
          var digit = 0;
          while (data !== 0) {
            digit++;
            data >>>= 1;
          }
          return digit;
        },
        getPatternPosition: function(typeNumber) {
          return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
        },
        getMask: function(maskPattern, i, j) {
          switch (maskPattern) {
            case QRMaskPattern.PATTERN000:
              return (i + j) % 2 === 0;
            case QRMaskPattern.PATTERN001:
              return i % 2 === 0;
            case QRMaskPattern.PATTERN010:
              return j % 3 === 0;
            case QRMaskPattern.PATTERN011:
              return (i + j) % 3 === 0;
            case QRMaskPattern.PATTERN100:
              return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
            case QRMaskPattern.PATTERN101:
              return i * j % 2 + i * j % 3 === 0;
            case QRMaskPattern.PATTERN110:
              return (i * j % 2 + i * j % 3) % 2 === 0;
            case QRMaskPattern.PATTERN111:
              return (i * j % 3 + (i + j) % 2) % 2 === 0;
            default:
              throw new Error("bad maskPattern:" + maskPattern);
          }
        },
        getErrorCorrectPolynomial: function(errorCorrectLength) {
          var a = new QRPolynomial([1], 0);
          for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0));
          }
          return a;
        },
        getLengthInBits: function(mode, type) {
          if (1 <= type && type < 10) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 10;
              case QRMode.MODE_ALPHA_NUM:
                return 9;
              case QRMode.MODE_8BIT_BYTE:
                return 8;
              case QRMode.MODE_KANJI:
                return 8;
              default:
                throw new Error("mode:" + mode);
            }
          } else if (type < 27) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 12;
              case QRMode.MODE_ALPHA_NUM:
                return 11;
              case QRMode.MODE_8BIT_BYTE:
                return 16;
              case QRMode.MODE_KANJI:
                return 10;
              default:
                throw new Error("mode:" + mode);
            }
          } else if (type < 41) {
            switch (mode) {
              case QRMode.MODE_NUMBER:
                return 14;
              case QRMode.MODE_ALPHA_NUM:
                return 13;
              case QRMode.MODE_8BIT_BYTE:
                return 16;
              case QRMode.MODE_KANJI:
                return 12;
              default:
                throw new Error("mode:" + mode);
            }
          } else {
            throw new Error("type:" + type);
          }
        },
        getLostPoint: function(qrCode) {
          var moduleCount = qrCode.getModuleCount();
          var lostPoint = 0;
          var row = 0;
          var col = 0;
          for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount; col++) {
              var sameCount = 0;
              var dark = qrCode.isDark(row, col);
              for (var r = -1; r <= 1; r++) {
                if (row + r < 0 || moduleCount <= row + r) {
                  continue;
                }
                for (var c = -1; c <= 1; c++) {
                  if (col + c < 0 || moduleCount <= col + c) {
                    continue;
                  }
                  if (r === 0 && c === 0) {
                    continue;
                  }
                  if (dark === qrCode.isDark(row + r, col + c)) {
                    sameCount++;
                  }
                }
              }
              if (sameCount > 5) {
                lostPoint += 3 + sameCount - 5;
              }
            }
          }
          for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
              var count = 0;
              if (qrCode.isDark(row, col)) count++;
              if (qrCode.isDark(row + 1, col)) count++;
              if (qrCode.isDark(row, col + 1)) count++;
              if (qrCode.isDark(row + 1, col + 1)) count++;
              if (count === 0 || count === 4) {
                lostPoint += 3;
              }
            }
          }
          for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
              if (qrCode.isDark(row, col) && !qrCode.isDark(row, col + 1) && qrCode.isDark(row, col + 2) && qrCode.isDark(row, col + 3) && qrCode.isDark(row, col + 4) && !qrCode.isDark(row, col + 5) && qrCode.isDark(row, col + 6)) {
                lostPoint += 40;
              }
            }
          }
          for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
              if (qrCode.isDark(row, col) && !qrCode.isDark(row + 1, col) && qrCode.isDark(row + 2, col) && qrCode.isDark(row + 3, col) && qrCode.isDark(row + 4, col) && !qrCode.isDark(row + 5, col) && qrCode.isDark(row + 6, col)) {
                lostPoint += 40;
              }
            }
          }
          var darkCount = 0;
          for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
              if (qrCode.isDark(row, col)) {
                darkCount++;
              }
            }
          }
          var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
          lostPoint += ratio * 10;
          return lostPoint;
        }
      };
      module.exports = QRUtil;
    }
  });

  // frontend/components/QRCode/QRErrorCorrectLevel.js
  var require_QRErrorCorrectLevel = __commonJS({
    "frontend/components/QRCode/QRErrorCorrectLevel.js"(exports, module) {
      module.exports = {
        L: 1,
        M: 0,
        Q: 3,
        H: 2
      };
    }
  });

  // frontend/components/QRCode/QRRSBlock.js
  var require_QRRSBlock = __commonJS({
    "frontend/components/QRCode/QRRSBlock.js"(exports, module) {
      var QRErrorCorrectLevel = require_QRErrorCorrectLevel();
      function QRRSBlock(totalCount, dataCount) {
        this.totalCount = totalCount;
        this.dataCount = dataCount;
      }
      QRRSBlock.RS_BLOCK_TABLE = [
        // L
        // M
        // Q
        // H
        // 1
        [1, 26, 19],
        [1, 26, 16],
        [1, 26, 13],
        [1, 26, 9],
        // 2
        [1, 44, 34],
        [1, 44, 28],
        [1, 44, 22],
        [1, 44, 16],
        // 3
        [1, 70, 55],
        [1, 70, 44],
        [2, 35, 17],
        [2, 35, 13],
        // 4		
        [1, 100, 80],
        [2, 50, 32],
        [2, 50, 24],
        [4, 25, 9],
        // 5
        [1, 134, 108],
        [2, 67, 43],
        [2, 33, 15, 2, 34, 16],
        [2, 33, 11, 2, 34, 12],
        // 6
        [2, 86, 68],
        [4, 43, 27],
        [4, 43, 19],
        [4, 43, 15],
        // 7		
        [2, 98, 78],
        [4, 49, 31],
        [2, 32, 14, 4, 33, 15],
        [4, 39, 13, 1, 40, 14],
        // 8
        [2, 121, 97],
        [2, 60, 38, 2, 61, 39],
        [4, 40, 18, 2, 41, 19],
        [4, 40, 14, 2, 41, 15],
        // 9
        [2, 146, 116],
        [3, 58, 36, 2, 59, 37],
        [4, 36, 16, 4, 37, 17],
        [4, 36, 12, 4, 37, 13],
        // 10		
        [2, 86, 68, 2, 87, 69],
        [4, 69, 43, 1, 70, 44],
        [6, 43, 19, 2, 44, 20],
        [6, 43, 15, 2, 44, 16],
        // 11
        [4, 101, 81],
        [1, 80, 50, 4, 81, 51],
        [4, 50, 22, 4, 51, 23],
        [3, 36, 12, 8, 37, 13],
        // 12
        [2, 116, 92, 2, 117, 93],
        [6, 58, 36, 2, 59, 37],
        [4, 46, 20, 6, 47, 21],
        [7, 42, 14, 4, 43, 15],
        // 13
        [4, 133, 107],
        [8, 59, 37, 1, 60, 38],
        [8, 44, 20, 4, 45, 21],
        [12, 33, 11, 4, 34, 12],
        // 14
        [3, 145, 115, 1, 146, 116],
        [4, 64, 40, 5, 65, 41],
        [11, 36, 16, 5, 37, 17],
        [11, 36, 12, 5, 37, 13],
        // 15
        [5, 109, 87, 1, 110, 88],
        [5, 65, 41, 5, 66, 42],
        [5, 54, 24, 7, 55, 25],
        [11, 36, 12],
        // 16
        [5, 122, 98, 1, 123, 99],
        [7, 73, 45, 3, 74, 46],
        [15, 43, 19, 2, 44, 20],
        [3, 45, 15, 13, 46, 16],
        // 17
        [1, 135, 107, 5, 136, 108],
        [10, 74, 46, 1, 75, 47],
        [1, 50, 22, 15, 51, 23],
        [2, 42, 14, 17, 43, 15],
        // 18
        [5, 150, 120, 1, 151, 121],
        [9, 69, 43, 4, 70, 44],
        [17, 50, 22, 1, 51, 23],
        [2, 42, 14, 19, 43, 15],
        // 19
        [3, 141, 113, 4, 142, 114],
        [3, 70, 44, 11, 71, 45],
        [17, 47, 21, 4, 48, 22],
        [9, 39, 13, 16, 40, 14],
        // 20
        [3, 135, 107, 5, 136, 108],
        [3, 67, 41, 13, 68, 42],
        [15, 54, 24, 5, 55, 25],
        [15, 43, 15, 10, 44, 16],
        // 21
        [4, 144, 116, 4, 145, 117],
        [17, 68, 42],
        [17, 50, 22, 6, 51, 23],
        [19, 46, 16, 6, 47, 17],
        // 22
        [2, 139, 111, 7, 140, 112],
        [17, 74, 46],
        [7, 54, 24, 16, 55, 25],
        [34, 37, 13],
        // 23
        [4, 151, 121, 5, 152, 122],
        [4, 75, 47, 14, 76, 48],
        [11, 54, 24, 14, 55, 25],
        [16, 45, 15, 14, 46, 16],
        // 24
        [6, 147, 117, 4, 148, 118],
        [6, 73, 45, 14, 74, 46],
        [11, 54, 24, 16, 55, 25],
        [30, 46, 16, 2, 47, 17],
        // 25
        [8, 132, 106, 4, 133, 107],
        [8, 75, 47, 13, 76, 48],
        [7, 54, 24, 22, 55, 25],
        [22, 45, 15, 13, 46, 16],
        // 26
        [10, 142, 114, 2, 143, 115],
        [19, 74, 46, 4, 75, 47],
        [28, 50, 22, 6, 51, 23],
        [33, 46, 16, 4, 47, 17],
        // 27
        [8, 152, 122, 4, 153, 123],
        [22, 73, 45, 3, 74, 46],
        [8, 53, 23, 26, 54, 24],
        [12, 45, 15, 28, 46, 16],
        // 28
        [3, 147, 117, 10, 148, 118],
        [3, 73, 45, 23, 74, 46],
        [4, 54, 24, 31, 55, 25],
        [11, 45, 15, 31, 46, 16],
        // 29
        [7, 146, 116, 7, 147, 117],
        [21, 73, 45, 7, 74, 46],
        [1, 53, 23, 37, 54, 24],
        [19, 45, 15, 26, 46, 16],
        // 30
        [5, 145, 115, 10, 146, 116],
        [19, 75, 47, 10, 76, 48],
        [15, 54, 24, 25, 55, 25],
        [23, 45, 15, 25, 46, 16],
        // 31
        [13, 145, 115, 3, 146, 116],
        [2, 74, 46, 29, 75, 47],
        [42, 54, 24, 1, 55, 25],
        [23, 45, 15, 28, 46, 16],
        // 32
        [17, 145, 115],
        [10, 74, 46, 23, 75, 47],
        [10, 54, 24, 35, 55, 25],
        [19, 45, 15, 35, 46, 16],
        // 33
        [17, 145, 115, 1, 146, 116],
        [14, 74, 46, 21, 75, 47],
        [29, 54, 24, 19, 55, 25],
        [11, 45, 15, 46, 46, 16],
        // 34
        [13, 145, 115, 6, 146, 116],
        [14, 74, 46, 23, 75, 47],
        [44, 54, 24, 7, 55, 25],
        [59, 46, 16, 1, 47, 17],
        // 35
        [12, 151, 121, 7, 152, 122],
        [12, 75, 47, 26, 76, 48],
        [39, 54, 24, 14, 55, 25],
        [22, 45, 15, 41, 46, 16],
        // 36
        [6, 151, 121, 14, 152, 122],
        [6, 75, 47, 34, 76, 48],
        [46, 54, 24, 10, 55, 25],
        [2, 45, 15, 64, 46, 16],
        // 37
        [17, 152, 122, 4, 153, 123],
        [29, 74, 46, 14, 75, 47],
        [49, 54, 24, 10, 55, 25],
        [24, 45, 15, 46, 46, 16],
        // 38
        [4, 152, 122, 18, 153, 123],
        [13, 74, 46, 32, 75, 47],
        [48, 54, 24, 14, 55, 25],
        [42, 45, 15, 32, 46, 16],
        // 39
        [20, 147, 117, 4, 148, 118],
        [40, 75, 47, 7, 76, 48],
        [43, 54, 24, 22, 55, 25],
        [10, 45, 15, 67, 46, 16],
        // 40
        [19, 148, 118, 6, 149, 119],
        [18, 75, 47, 31, 76, 48],
        [34, 54, 24, 34, 55, 25],
        [20, 45, 15, 61, 46, 16]
      ];
      QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
        var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
        if (rsBlock === void 0) {
          throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
        }
        var length2 = rsBlock.length / 3;
        var list = [];
        for (var i = 0; i < length2; i++) {
          var count = rsBlock[i * 3 + 0];
          var totalCount = rsBlock[i * 3 + 1];
          var dataCount = rsBlock[i * 3 + 2];
          for (var j = 0; j < count; j++) {
            list.push(new QRRSBlock(totalCount, dataCount));
          }
        }
        return list;
      };
      QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {
        switch (errorCorrectLevel) {
          case QRErrorCorrectLevel.L:
            return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
          case QRErrorCorrectLevel.M:
            return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
          case QRErrorCorrectLevel.Q:
            return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
          case QRErrorCorrectLevel.H:
            return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
          default:
            return void 0;
        }
      };
      module.exports = QRRSBlock;
    }
  });

  // frontend/components/QRCode/QRBitBuffer.js
  var require_QRBitBuffer = __commonJS({
    "frontend/components/QRCode/QRBitBuffer.js"(exports, module) {
      function QRBitBuffer() {
        this.buffer = [];
        this.length = 0;
      }
      QRBitBuffer.prototype = {
        get: function(index) {
          var bufIndex = Math.floor(index / 8);
          return (this.buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
        },
        put: function(num, length2) {
          for (var i = 0; i < length2; i++) {
            this.putBit((num >>> length2 - i - 1 & 1) == 1);
          }
        },
        getLengthInBits: function() {
          return this.length;
        },
        putBit: function(bit) {
          var bufIndex = Math.floor(this.length / 8);
          if (this.buffer.length <= bufIndex) {
            this.buffer.push(0);
          }
          if (bit) {
            this.buffer[bufIndex] |= 128 >>> this.length % 8;
          }
          this.length++;
        }
      };
      module.exports = QRBitBuffer;
    }
  });

  // frontend/components/QRCode/index.js
  var require_QRCode = __commonJS({
    "frontend/components/QRCode/index.js"(exports, module) {
      var QR8bitByte = require_QR8bitByte();
      var QRUtil = require_QRUtil();
      var QRPolynomial = require_QRPolynomial();
      var QRRSBlock = require_QRRSBlock();
      var QRBitBuffer = require_QRBitBuffer();
      function QRCode(typeNumber, errorCorrectLevel) {
        this.typeNumber = typeNumber;
        this.errorCorrectLevel = errorCorrectLevel;
        this.modules = null;
        this.moduleCount = 0;
        this.dataCache = null;
        this.dataList = [];
      }
      QRCode.prototype = {
        addData: function(data) {
          var newData = new QR8bitByte(data);
          this.dataList.push(newData);
          this.dataCache = null;
        },
        isDark: function(row, col) {
          if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
            throw new Error(row + "," + col);
          }
          return this.modules[row][col];
        },
        getModuleCount: function() {
          return this.moduleCount;
        },
        make: function() {
          if (this.typeNumber < 1) {
            var typeNumber = 1;
            for (typeNumber = 1; typeNumber < 40; typeNumber++) {
              var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);
              var buffer = new QRBitBuffer();
              var totalDataCount = 0;
              for (var i = 0; i < rsBlocks.length; i++) {
                totalDataCount += rsBlocks[i].dataCount;
              }
              for (var x = 0; x < this.dataList.length; x++) {
                var data = this.dataList[x];
                buffer.put(data.mode, 4);
                buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber));
                data.write(buffer);
              }
              if (buffer.getLengthInBits() <= totalDataCount * 8)
                break;
            }
            this.typeNumber = typeNumber;
          }
          this.makeImpl(false, this.getBestMaskPattern());
        },
        makeImpl: function(test, maskPattern) {
          this.moduleCount = this.typeNumber * 4 + 17;
          this.modules = new Array(this.moduleCount);
          for (var row = 0; row < this.moduleCount; row++) {
            this.modules[row] = new Array(this.moduleCount);
            for (var col = 0; col < this.moduleCount; col++) {
              this.modules[row][col] = null;
            }
          }
          this.setupPositionProbePattern(0, 0);
          this.setupPositionProbePattern(this.moduleCount - 7, 0);
          this.setupPositionProbePattern(0, this.moduleCount - 7);
          this.setupPositionAdjustPattern();
          this.setupTimingPattern();
          this.setupTypeInfo(test, maskPattern);
          if (this.typeNumber >= 7) {
            this.setupTypeNumber(test);
          }
          if (this.dataCache === null) {
            this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
          }
          this.mapData(this.dataCache, maskPattern);
        },
        setupPositionProbePattern: function(row, col) {
          for (var r = -1; r <= 7; r++) {
            if (row + r <= -1 || this.moduleCount <= row + r) continue;
            for (var c = -1; c <= 7; c++) {
              if (col + c <= -1 || this.moduleCount <= col + c) continue;
              if (0 <= r && r <= 6 && (c === 0 || c === 6) || 0 <= c && c <= 6 && (r === 0 || r === 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
                this.modules[row + r][col + c] = true;
              } else {
                this.modules[row + r][col + c] = false;
              }
            }
          }
        },
        getBestMaskPattern: function() {
          var minLostPoint = 0;
          var pattern = 0;
          for (var i = 0; i < 8; i++) {
            this.makeImpl(true, i);
            var lostPoint = QRUtil.getLostPoint(this);
            if (i === 0 || minLostPoint > lostPoint) {
              minLostPoint = lostPoint;
              pattern = i;
            }
          }
          return pattern;
        },
        createMovieClip: function(target_mc, instance_name, depth) {
          var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
          var cs = 1;
          this.make();
          for (var row = 0; row < this.modules.length; row++) {
            var y = row * cs;
            for (var col = 0; col < this.modules[row].length; col++) {
              var x = col * cs;
              var dark = this.modules[row][col];
              if (dark) {
                qr_mc.beginFill(0, 100);
                qr_mc.moveTo(x, y);
                qr_mc.lineTo(x + cs, y);
                qr_mc.lineTo(x + cs, y + cs);
                qr_mc.lineTo(x, y + cs);
                qr_mc.endFill();
              }
            }
          }
          return qr_mc;
        },
        setupTimingPattern: function() {
          for (var r = 8; r < this.moduleCount - 8; r++) {
            if (this.modules[r][6] !== null) {
              continue;
            }
            this.modules[r][6] = r % 2 === 0;
          }
          for (var c = 8; c < this.moduleCount - 8; c++) {
            if (this.modules[6][c] !== null) {
              continue;
            }
            this.modules[6][c] = c % 2 === 0;
          }
        },
        setupPositionAdjustPattern: function() {
          var pos = QRUtil.getPatternPosition(this.typeNumber);
          for (var i = 0; i < pos.length; i++) {
            for (var j = 0; j < pos.length; j++) {
              var row = pos[i];
              var col = pos[j];
              if (this.modules[row][col] !== null) {
                continue;
              }
              for (var r = -2; r <= 2; r++) {
                for (var c = -2; c <= 2; c++) {
                  if (Math.abs(r) === 2 || Math.abs(c) === 2 || r === 0 && c === 0) {
                    this.modules[row + r][col + c] = true;
                  } else {
                    this.modules[row + r][col + c] = false;
                  }
                }
              }
            }
          }
        },
        setupTypeNumber: function(test) {
          var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
          var mod;
          for (var i = 0; i < 18; i++) {
            mod = !test && (bits >> i & 1) === 1;
            this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
          }
          for (var x = 0; x < 18; x++) {
            mod = !test && (bits >> x & 1) === 1;
            this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
          }
        },
        setupTypeInfo: function(test, maskPattern) {
          var data = this.errorCorrectLevel << 3 | maskPattern;
          var bits = QRUtil.getBCHTypeInfo(data);
          var mod;
          for (var v = 0; v < 15; v++) {
            mod = !test && (bits >> v & 1) === 1;
            if (v < 6) {
              this.modules[v][8] = mod;
            } else if (v < 8) {
              this.modules[v + 1][8] = mod;
            } else {
              this.modules[this.moduleCount - 15 + v][8] = mod;
            }
          }
          for (var h = 0; h < 15; h++) {
            mod = !test && (bits >> h & 1) === 1;
            if (h < 8) {
              this.modules[8][this.moduleCount - h - 1] = mod;
            } else if (h < 9) {
              this.modules[8][15 - h - 1 + 1] = mod;
            } else {
              this.modules[8][15 - h - 1] = mod;
            }
          }
          this.modules[this.moduleCount - 8][8] = !test;
        },
        mapData: function(data, maskPattern) {
          var inc = -1;
          var row = this.moduleCount - 1;
          var bitIndex = 7;
          var byteIndex = 0;
          for (var col = this.moduleCount - 1; col > 0; col -= 2) {
            if (col === 6) col--;
            while (true) {
              for (var c = 0; c < 2; c++) {
                if (this.modules[row][col - c] === null) {
                  var dark = false;
                  if (byteIndex < data.length) {
                    dark = (data[byteIndex] >>> bitIndex & 1) === 1;
                  }
                  var mask = QRUtil.getMask(maskPattern, row, col - c);
                  if (mask) {
                    dark = !dark;
                  }
                  this.modules[row][col - c] = dark;
                  bitIndex--;
                  if (bitIndex === -1) {
                    byteIndex++;
                    bitIndex = 7;
                  }
                }
              }
              row += inc;
              if (row < 0 || this.moduleCount <= row) {
                row -= inc;
                inc = -inc;
                break;
              }
            }
          }
        }
      };
      QRCode.PAD0 = 236;
      QRCode.PAD1 = 17;
      QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
        var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
        var buffer = new QRBitBuffer();
        for (var i = 0; i < dataList.length; i++) {
          var data = dataList[i];
          buffer.put(data.mode, 4);
          buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber));
          data.write(buffer);
        }
        var totalDataCount = 0;
        for (var x = 0; x < rsBlocks.length; x++) {
          totalDataCount += rsBlocks[x].dataCount;
        }
        if (buffer.getLengthInBits() > totalDataCount * 8) {
          throw new Error("code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")");
        }
        if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
          buffer.put(0, 4);
        }
        while (buffer.getLengthInBits() % 8 !== 0) {
          buffer.putBit(false);
        }
        while (true) {
          if (buffer.getLengthInBits() >= totalDataCount * 8) {
            break;
          }
          buffer.put(QRCode.PAD0, 8);
          if (buffer.getLengthInBits() >= totalDataCount * 8) {
            break;
          }
          buffer.put(QRCode.PAD1, 8);
        }
        return QRCode.createBytes(buffer, rsBlocks);
      };
      QRCode.createBytes = function(buffer, rsBlocks) {
        var offset = 0;
        var maxDcCount = 0;
        var maxEcCount = 0;
        var dcdata = new Array(rsBlocks.length);
        var ecdata = new Array(rsBlocks.length);
        for (var r = 0; r < rsBlocks.length; r++) {
          var dcCount = rsBlocks[r].dataCount;
          var ecCount = rsBlocks[r].totalCount - dcCount;
          maxDcCount = Math.max(maxDcCount, dcCount);
          maxEcCount = Math.max(maxEcCount, ecCount);
          dcdata[r] = new Array(dcCount);
          for (var i = 0; i < dcdata[r].length; i++) {
            dcdata[r][i] = 255 & buffer.buffer[i + offset];
          }
          offset += dcCount;
          var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
          var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);
          var modPoly = rawPoly.mod(rsPoly);
          ecdata[r] = new Array(rsPoly.getLength() - 1);
          for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
            ecdata[r][x] = modIndex >= 0 ? modPoly.get(modIndex) : 0;
          }
        }
        var totalCodeCount = 0;
        for (var y = 0; y < rsBlocks.length; y++) {
          totalCodeCount += rsBlocks[y].totalCount;
        }
        var data = new Array(totalCodeCount);
        var index = 0;
        for (var z = 0; z < maxDcCount; z++) {
          for (var s = 0; s < rsBlocks.length; s++) {
            if (z < dcdata[s].length) {
              data[index++] = dcdata[s][z];
            }
          }
        }
        for (var xx = 0; xx < maxEcCount; xx++) {
          for (var t = 0; t < rsBlocks.length; t++) {
            if (xx < ecdata[t].length) {
              data[index++] = ecdata[t][xx];
            }
          }
        }
        return data;
      };
      module.exports = QRCode;
    }
  });

  // explore-campus/components/preview.mjs
  function manualDeck(main, t, access) {
    const get = (q) => main.querySelector(q);
    const make = (tag, cls, text) => {
      const node = document.createElement(tag);
      node.className = cls;
      if (text) node.textContent = text;
      return node;
    };
    const tabs = make("div", "deckTabs");
    const put = (card, ...nodes) => {
      for (const n of nodes) if (n) card.append(n);
    };
    const deck = make("div", "previewDeck");
    const summary = get(".routeSummary"), tracking = get(".tracking");
    const meta = make("section", "placeCard");
    const options = make("section", "choiceCard");
    const turn = make("section", "turnCard");
    const actions = make("section", "actionCard");
    const details = get("details:not(#issue)"), issue = get("#issue");
    const select = get("#gate")?.parentElement;
    const gallery = get(".gallery");
    const routes2 = [...main.querySelectorAll("[data-path]")];
    const controls = get(".journeyControls");
    const steps = get("#steps");
    const warn = get(".warn");
    const facts = make("div", "placeFacts");
    for (const n of [...main.childNodes]) {
      if ([summary, tracking, steps, details, issue, select, controls, gallery, ...routes2].includes(n) || n.id === "use" || n.id === "morePlace") continue;
      facts.append(n);
    }
    const sub = summary.querySelector("small");
    if (sub) {
      const parts = sub.textContent.split(" · ");
      if (parts.length > 2) {
        facts.prepend(make("p", "", parts.slice(2).join(" · ")));
        sub.textContent = parts.slice(0, 2).join(" · ");
      }
    }
    if (warn) {
      const note = make("small", "estimateNote" + (access ? " important" : ""), access || t("Estimated approach") + " · " + t("Confirm access on site"));
      meta.append(note);
    }
    meta.prepend(summary);
    if (tracking) meta.append(tracking);
    put(options, select, ...routes2);
    const key2 = controls.querySelector("small");
    if (key2) options.append(key2);
    if (routes2.length > 1) routes2[1].title = key2?.textContent || "";
    put(turn, steps);
    put(actions, ...[...controls.children], get("#use"), get("#morePlace"), details, issue);
    details.querySelector("summary").after(facts);
    if (gallery.childElementCount) details.append(gallery);
    for (const item of [details, issue]) {
      item.addEventListener("toggle", () => {
        if (item.open) {
          for (const other of [details, issue]) if (other !== item) other.open = false;
          item.scrollTop = 0;
        }
      });
      item.onkeydown = (e) => {
        if (e.key === "Escape") {
          item.open = false;
          item.querySelector("summary").focus();
        }
      };
    }
    deck.append(meta, options, turn, actions);
    const sections = [["route", "Route"], ["choices", "Options"], ["turns", "Turns"], ["actions", "Actions"]];
    const show = (k) => {
      deck.dataset.section = k;
      for (const button of tabs.children) button.setAttribute("aria-pressed", String(button.dataset.section === k));
    };
    for (const [k, label] of sections) {
      const b = make("button", "", t(label));
      b.dataset.section = k;
      b.onclick = () => show(k);
      if (k === "turns" && !steps || k === "choices" && !options.childElementCount) b.hidden = true;
      tabs.append(b);
    }
    show("route");
    main.replaceChildren(tabs, deck);
  }
  function turnPages(host, items, t) {
    const group = document.createElement("div");
    group.className = "turnPages";
    const bar = document.createElement("div");
    const title = document.createElement("span");
    title.textContent = t("Upcoming turns");
    bar.append(title);
    const body = document.createElement("ol");
    let start2 = 0;
    function page(at2) {
      start2 = at2;
      body.start = at2 + 1;
      body.innerHTML = items.slice(at2, at2 + 3).map((line) => "<li>" + line + "</li>").join("");
      back.disabled = !at2;
      next.disabled = at2 + 3 >= items.length;
      count.textContent = 1 + Math.floor(at2 / 3) + " / " + Math.ceil(items.length / 3);
    }
    const control = (step, label, icon) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", t(label));
      b.textContent = icon;
      b.onclick = () => page(start2 + step);
      return b;
    };
    const count = document.createElement("small");
    const back = control(-3, "Previous turns", "‹"), next = control(3, "Next turns", "›");
    if (items.length > 3) bar.append(back, count, next);
    group.append(bar, body);
    host.append(group);
    page(0);
  }

  // explore-campus/navigation/route.mjs
  var perimeterOf = (d) => d.places.find((p) => p.kind === "boundary").pts;
  var dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  var gps = ([x, y]) => [13.378 - y / 110635, 77.092 + x / 108320];
  var local = (lat, lon) => [(lon - 77.092) * 108320, (13.378 - lat) * 110635];
  function inside([x, y], pts) {
    let c = false;
    pts.forEach(([a, b], i) => {
      let [u, v] = pts[(i + 1) % pts.length];
      if (b > y != v > y && x < (u - a) * (y - b) / (v - b) + a) c = !c;
    });
    return c;
  }
  var center = (p) => p.pts.reduce(([x, y], [a, b]) => [x + a / p.pts.length, y + b / p.pts.length], [0, 0]);
  var norm = (s) => String(s ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");
  function search(list, q) {
    const query = norm(q);
    if (q.trim() && !query) return [];
    const tokens = q.trim().split(/\s+/).map(norm).filter(Boolean);
    const words = tokens.length > 1 && tokens.every((w) => /^[a-z]$/.test(w)) ? [query] : tokens;
    const matches = [];
    for (const p of list) {
      if (p.restricted || ["road", "boundary"].includes(p.kind)) continue;
      const names = [p.name, p.kn, p.hindi].map(norm).filter(Boolean);
      const exact = names.includes(query);
      const fields = [...names, p.alias, p.id === 8 ? "central library ಗ್ರಂಥಾಲಯ पुस्तकालय" : "", p.kind, p.description, ...(p.gates || []).map((g) => g.label)].map(norm);
      if (!exact && !words.every((w) => fields.some((f) => f.includes(w)))) continue;
      matches.push({ p, rank: exact ? 0 : names.some((n) => n.startsWith(query)) ? 1 : 2 });
    }
    const code = /^[a-z]{2,3}$/.test(query) && matches.some((m2) => m2.rank === 0);
    return matches.filter((m2) => !code || m2.rank === 0).sort((a, b) => a.rank - b.rank || a.p.name.localeCompare(b.p.name)).map((m2) => m2.p);
  }
  function project(p, a, b) {
    const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (dist(a, b) ** 2 || 1)));
    return a.map((v, i) => v + t * (b[i] - v));
  }
  var edges = (lines) => lines.flatMap((l) => l.slice(1).map((b, i) => [l[i], b]));
  function snap(p, segments) {
    let best = { d: Infinity };
    for (let e of segments) {
      let point = project(p, ...e), d = dist(point, p);
      if (d < best.d) best = { point, d, e };
    }
    return best;
  }
  function approach(place, segments) {
    if (place.kind === "gate") return { point: place.point, d: 0 };
    if (Array.isArray(place)) return snap(place, segments);
    if (place.gates?.length) {
      let gate = place.gates[place.gateIndex || 0];
      return { point: gate.path.at(-1), gate, d: 0 };
    }
    let hits = place.pts.map((x) => snap(x, segments));
    for (let [a, b] of segments) {
      for (let [u, v] of edges([[...place.pts, place.pts[0]]])) {
        for (let point of [a, b]) hits.push({ point, e: [a, b], d: dist(point, project(point, u, v)) });
      }
    }
    return hits.sort((a, b) => a.d - b.d || dist(a.point, center(place)) - dist(b.point, center(place)))[0];
  }
  function length(path) {
    return edges([path]).reduce((n, e) => n + dist(...e), 0);
  }
  var key = (p) => p.map((x) => Math.round(x * 1e5)).join(":");
  function allowed(g, m2, strict) {
    return !g.closed && g.modes.includes(m2) && (!strict || g.status === "surveyed" && validSurvey(g)) && !(g.kind === "stairs" && m2 !== "walk");
  }
  function available(d, mode = "walk", strict = false) {
    const { base, links } = accessNetwork(d);
    const permitted = base.filter((e, i) => !d.closed.includes(i) && (!strict || !d.gaps.includes(i)) && (d.modes[i] || ["walk"]).includes(mode));
    return permitted.concat(edges(links.filter((l) => allowed(l.gate, mode, strict)).map((l) => l.path)));
  }
  var cross = ([a, b], [x, y]) => a * y - b * x;
  var minus = (a, b) => a.map((v, i) => v - b[i]);
  function intersection([a, b], [c, d]) {
    let u = minus(b, a), v = minus(d, c), w = minus(c, a), det = cross(u, v);
    if (Math.abs(det) < 1e-9) return;
    let t = cross(w, v) / det, s = cross(w, u) / det;
    if (t >= 0 && s >= 0 && t <= 1 && s <= 1) return a.map((x, i) => x + t * u[i]);
  }
  function clearLine(a, b, data) {
    if (!inside(a, perimeterOf(data)) || !inside(b, perimeterOf(data))) return false;
    if (data.walls?.some((e) => intersection([a, b], e))) return false;
    return !data.places.some((q) => ["building", "fountain"].includes(q.kind) && (inside(a, q.pts) || inside(b, q.pts) || edges([[...q.pts, q.pts[0]]]).some((e) => intersection([a, b], e))));
  }
  function routes(data, from, to, strict = false, mode = "walk", weight = dist) {
    const all = available(data, mode, strict);
    const a = approach(from, all), b = approach(to, all), empty = { a, b, paths: [] };
    if (from.restricted || to.restricted) return empty;
    if ([a, b].some((s) => !s.point || s.d > 20 || s.gate && !allowed(s.gate, mode, strict))) return empty;
    if ([from, to].some((p, i) => Array.isArray(p) && !clearLine(p, [a, b][i].point, data))) return empty;
    if (strict && [from, to].some((p) => p.kind === "gate")) return empty;
    let graph = /* @__PURE__ */ new Map(), points = /* @__PURE__ */ new Map();
    function link(x, y) {
      let k = key(x);
      points.set(k, x);
      if (!graph.has(k)) graph.set(k, /* @__PURE__ */ new Set());
      if (k !== key(y)) graph.get(k).add(key(y));
    }
    let cuts = all.map((e) => [...e]);
    for (let i = 0; i < all.length; i++) {
      let [u, v] = all[i];
      for (let s of [a, b]) if (dist(s.point, project(s.point, u, v)) < 1e-5) cuts[i].push(s.point);
      for (let j = i + 1; j < all.length; j++) {
        let [x, y] = all[j];
        if ([0, 1].some((k) => Math.max(u[k], v[k]) + 1e-5 < Math.min(x[k], y[k]) || Math.max(x[k], y[k]) + 1e-5 < Math.min(u[k], v[k]))) continue;
        let h = intersection(all[i], all[j]);
        if (h) {
          cuts[i].push(h);
          cuts[j].push(h);
        }
        for (let q of [u, v]) if (dist(q, project(q, x, y)) < 1e-5) cuts[j].push(q);
        for (let q of [x, y]) if (dist(q, project(q, u, v)) < 1e-5) cuts[i].push(q);
      }
      cuts[i].sort((x, y) => dist(x, u) - dist(y, u));
      for (let [x, y] of edges([cuts[i]])) {
        link(x, y);
        link(y, x);
      }
    }
    let start2 = key(a.point), end = key(b.point);
    if (!graph.has(start2) || !graph.has(end)) return empty;
    points.set(start2, a.point);
    points.set(end, b.point);
    function solve(block) {
      let cost = /* @__PURE__ */ new Map([[start2, 0]]), prev = /* @__PURE__ */ new Map(), todo = /* @__PURE__ */ new Set([start2]);
      while (todo.size) {
        let k, low = Infinity;
        for (let v of todo) {
          let w = cost.get(v);
          if (w < low) {
            low = w;
            k = v;
          }
        }
        if (k === end) {
          let path = [];
          while (k) {
            path.unshift(points.get(k));
            k = prev.get(k);
          }
          return path;
        }
        todo.delete(k);
        for (let j of graph.get(k)) {
          if (block?.includes(k) && block.includes(j)) continue;
          let c = low + weight(points.get(j), points.get(k));
          if (c < (cost.get(j) ?? Infinity)) {
            cost.set(j, c);
            prev.set(j, k);
            todo.add(j);
          }
        }
      }
    }
    let main = solve(), alt = main && edges([main]).map((e) => solve(e.map(key))).filter(Boolean).sort((a2, b2) => length(a2) - length(b2))[0];
    return { a, b, paths: [main, alt].filter(Boolean) };
  }
  function turns(path) {
    let out = [], n = 0;
    for (let i = 1; i < path.length - 1; i++) {
      let [a, b, c] = path.slice(i - 1, i + 2);
      n += dist(a, b);
      let angle = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
      angle = Math.atan2(Math.sin(angle), Math.cos(angle));
      if (Math.abs(angle) > 0.52) out.push([n, angle > 0 ? "Right" : "Left"]);
    }
    return [...out, [length(path), "Road stop"]];
  }
  function accessNetwork(data) {
    let base = edges(data.lines), links = [];
    for (let p of data.places) for (let gate of p.gates || []) {
      let joint = snap(gate.path[0], base);
      let path = [joint.point, ...gate.path.slice(1)];
      links.push({ p, gate, joint, path });
    }
    return { base, links, all: [...base, ...edges(links.map((l) => l.path))] };
  }
  function validSurvey(g) {
    if (typeof g.surveyor !== "string" || !g.surveyor.trim() || g.surveyor.length > 100 || !/^\d{4}-\d{2}-\d{2}$/.test(g.surveyDate)) return false;
    const date = /* @__PURE__ */ new Date(g.surveyDate + "T00:00:00Z");
    return Number.isFinite(+date) && date.toISOString().slice(0, 10) === g.surveyDate && g.surveyDate <= new Date(Date.now() + 198e5).toISOString().slice(0, 10);
  }
  function checkGates(data) {
    if (data.places.filter((p) => p.kind === "boundary").length !== 1) throw Error("Exactly one boundary is required");
    let { links } = accessNetwork(data);
    if (links.length > 150) throw Error("Too many entrances");
    for (let { p, gate: g, joint, path } of links) {
      if (!["building", "park", "sports", "parking", "fountain"].includes(p.kind) || !g.label?.trim() || !g.source?.trim() || !["estimated", "surveyed"].includes(g.status) || !["walkway", "ramp", "stairs", "drive"].includes(g.kind)) throw Error("Enter a name, evidence and access type");
      if (g.status === "surveyed" && !validSurvey(g)) throw Error("Enter a surveyor and a valid on-site survey date");
      if (!g.modes.length || !g.modes.every((m2) => ["walk", "chair", "bike", "car", "cycle"].includes(m2)) || g.kind === "stairs" && g.modes.some((m2) => m2 !== "walk") || g.kind !== "drive" && g.modes.some((m2) => ["car", "bike", "cycle"].includes(m2))) throw Error("Incompatible modes");
      if (path.length < 2 || path.length > 100 || joint.d > 4 || !g.path.every((v) => v.length === 2 && v.every(Number.isFinite))) throw Error("Begin on a mapped road and use at least two valid points");
      if (snap(path.at(-1), edges([[...p.pts, p.pts[0]]])).d > 3) throw Error("End within 3 m of the destination perimeter");
      for (let [a, b] of edges([path])) {
        let n = Math.ceil(dist(a, b) * 5);
        if (!clearLine(a, b, data) && dist(b, path.at(-1)) > 1e-3) throw Error("Obstructed link");
        if (!n || n > 4e3) throw Error("Remove duplicate or distant points");
        for (let i = 0; i <= n; i++) {
          let v = a.map((x, k) => x + (b[k] - x) * i / n);
          if (!inside(v, perimeterOf(data)) || data.places.some((q) => ["building", "fountain"].includes(q.kind) && inside(v, q.pts) && !(q === p && dist(v, path.at(-1)) < 0.05))) throw Error("Path leaves the campus or crosses a building");
        }
      }
    }
    return true;
  }
  function journey(data, from, to, strict = false, mode = "walk", parked = false) {
    if (!["car", "bike", "cycle"].includes(mode) || parked) return routes(data, from, to, strict, parked ? "walk" : mode);
    const { base, links } = accessNetwork(data), parking = data.places.find((p) => p.kind === "parking" && p.gates?.some((g) => g.kind === "drive" && allowed(g, mode, strict)));
    const a = approach(from, base), b = approach(to, base), empty = { a, b, paths: [] };
    if (from.restricted || to.restricted) return empty;
    if (!parking && to.kind !== "gate" || strict && data.vehicleEstimated || a.gate && !allowed(a.gate, "walk", strict)) return empty;
    const lot = { ...parking, gateIndex: parking?.gates.findIndex((g) => g.kind === "drive" && allowed(g, mode, strict)) };
    if (lot.id != null && from.id === lot.id || from.id != null && from.id === to.id) return routes(data, from, to, strict, "walk");
    let pickup = links.find((l) => l.gate === a.gate), start2 = pickup?.joint.point || from;
    if (pickup) {
      let roads = available(data, mode, strict), joint = snap(start2, roads);
      if (joint.d > 0.1) {
        let permitted = new Set(roads.flat().map(key)), choices = base.flat().filter((pt2) => permitted.has(key(pt2))).sort((x, y) => dist(x, start2) - dist(y, start2));
        let candidates2 = [...new Map(choices.map((q) => [key(q), q])).values()].slice(0, 6).map((q) => routes(data, from, q, strict, "walk").paths[0]).filter(Boolean);
        let closest = candidates2.sort((x, y) => length(x) - length(y))[0];
        if (!closest) return empty;
        start2 = closest.at(-1);
      }
    }
    let first = pickup ? routes(data, from, start2, strict, "walk").paths[0] : [];
    if (!first) return empty;
    let direct = to.kind === "gate" || lot.id != null && to.id === lot.id;
    let drive = routes(data, start2, direct ? to : lot, strict, mode);
    if (!drive.paths.length) return empty;
    let last = direct ? [[]] : routes(data, lot, to, strict, "walk").paths;
    let legs = drive.paths.flatMap((d) => last.map((w) => ({ first, drive: d, walk: w, parking: lot, path: [...first.slice(0, -1), ...d, ...w.slice(1)] })));
    legs.sort((a2, b2) => length(a2.path) - length(b2.path));
    legs = legs.slice(0, 2);
    return { a: pickup ? a : drive.a, b, legs, paths: legs.map((l) => l.path) };
  }
  function apron(o) {
    return o.center.map((v, i) => v + (i === 0 ? o.left[1] - o.right[1] : o.right[0] - o.left[0]) * 12 / o.width);
  }
  function canWalk(a, b, d) {
    if (d.walls.some((e) => intersection([a, b], e)) || snap(b, d.walls).d < 0.48) return false;
    if (d.openings.some((o) => o.official && [o.left, o.right].some((v) => dist(v.map((x, i) => x + o.arch[i] - o.center[i]), b) < 1.95))) return false;
    if (!inside(b, perimeterOf(d)) && !d.openings.some((o) => dist(b, project(b, o.center, apron(o))) < 2.8)) return false;
    return !d.places.some((p) => ["building", "fountain"].includes(p.kind) && (inside(b, p.pts) || snap(b, edges([[...p.pts, p.pts[0]]])).d < 0.86));
  }

  // explore-campus/maps/outdoor/walk.mjs
  function along(path, m2) {
    for (let [a, b] of edges([path])) {
      let n = dist(a, b);
      if (n > 0 && m2 < n) return a.map((x, i) => x + (b[i] - x) * m2 / n);
      m2 -= n;
    }
    return path.at(-1);
  }
  function scene(canvas, data, path, at2, yaw = 0, eye = 1.65, offset = 0) {
    let c = canvas.getContext("2d"), w = canvas.width, h = canvas.height, f = w * 0.65, mid = h * 0.52;
    let pos = along(path, Math.min(at2, Math.max(0, length(path) - 1.5))), next = along(path, at2 + 5);
    let heading = Math.atan2(next[1] - pos[1], next[0] - pos[0]), cs = Math.cos(heading + yaw), sn = Math.sin(heading + yaw);
    pos = [pos[0] - offset * Math.sin(heading), pos[1] + offset * Math.cos(heading)];
    let sky = c.createLinearGradient(0, 0, 0, mid);
    sky.addColorStop(0, "#5795cb");
    sky.addColorStop(1, "#dcebf0");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#719e75";
    c.fillRect(0, mid, w, h - mid);
    function cam([x2, y2, z = 0]) {
      x2 -= pos[0];
      y2 -= pos[1];
      return [y2 * cs - x2 * sn, eye - z, x2 * cs + y2 * sn];
    }
    function poly(world, fill, stroke, append = false) {
      let P = world.map(cam), out = [];
      for (let i = 0; i < P.length; i++) {
        let a = P[i], b = P[(i + 1) % P.length];
        if (a[2] >= 0.3) out.push(a);
        if (a[2] >= 0.3 !== b[2] >= 0.3) {
          let t = (0.3 - a[2]) / (b[2] - a[2]);
          out.push(a.map((x2, k) => x2 + (b[k] - x2) * t));
        }
      }
      if (out.length < 3) return;
      if (!append) c.beginPath();
      for (let [x2, y2, z] of out) c.lineTo(w / 2 + f * x2 / z, mid + f * y2 / z);
      c.closePath();
      if (append) return;
      c.fillStyle = fill;
      c.fill();
      if (stroke) {
        c.strokeStyle = stroke;
        c.stroke();
      }
    }
    function strip(a, b, width, col) {
      let n = dist(a, b);
      if (!n) return;
      let dx = (b[1] - a[1]) * width / n, dy = (a[0] - b[0]) * width / n;
      poly([[a[0] + dx, a[1] + dy], [b[0] + dx, b[1] + dy], [b[0] - dx, b[1] - dy], [a[0] - dx, a[1] - dy]], col);
    }
    for (let p of data.places) if (["park", "parking", "sports"].includes(p.kind)) poly(p.pts, { road: "#677681", park: "#338a64", parking: "#92999a", sports: "#429875" }[p.kind], "#d1d9cd");
    for (let [kind, parts] of Object.entries(data.surfaces)) for (let rings of parts) {
      c.beginPath();
      for (let ring of rings) poly(ring, null, null, true);
      c.fillStyle = kind === "road" ? "#677681" : "#c7b99c";
      c.fill("evenodd");
    }
    for (let [a, b] of edges([path])) strip(a, b, 0.42, "#0760e7");
    for (let n = at2 + 2; n < Math.min(length(path), at2 + 65); n += 4) strip(along(path, n), along(path, n + 1.3), 0.09, "#fff");
    let walls = [];
    for (let p of data.places.filter((q) => q.kind === "building")) {
      let levels = p.floors || 3;
      for (let [a, b] of edges([[...p.pts, p.pts[0]]])) {
        let depth = (cam(a)[2] + cam(b)[2]) / 2;
        if (Math.max(cam(a)[2], cam(b)[2]) < 0.3 || depth > 300) continue;
        walls.push({ a, b, depth, p, levels });
      }
    }
    for (let { a, b, depth, p, levels } of walls.sort((a2, b2) => b2.depth - a2.depth)) {
      let rect = function(l, r, z, t, color) {
        let point = (u, v) => [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]), v];
        poly([point(l, z), point(r, z), point(r, t), point(l, t)], color);
      };
      let n = dist(a, b);
      let tall = levels * 3.2;
      rect(0, 1, 0, tall, Math.abs(a[0] - b[0]) > n * 0.65 ? "#e6e3d6" : "#b7c6c9");
      rect(0, 1, tall - 0.28, tall, "#869fa8");
      if (depth < 140 && n > 4) {
        for (let k = 0; k < levels; k++) {
          let bays = depth < 70 ? Math.max(1, Math.round(n / 4)) : 1;
          for (let j = 0; j < bays; j++) rect((j + 0.11) / bays, (j + 0.89) / bays, 1 + k * 3.2, 2.6 + k * 3.2, ["hospital", "engineering", "medical"].includes(p.appearance?.style) ? "#306082" : "#576e79");
        }
      }
      for (let gate of p.gates || []) {
        let tip = gate.path.at(-1), joint = project(tip, a, b);
        if (dist(tip, joint) > 0.55 || n < 3) continue;
        let m2 = dist(a, joint) / n, r = Math.min(m2, 1 - m2, (["hospital", "engineering", "medical"].includes(p.appearance?.style) ? 5 : 1.65) / n);
        if (r < 0.01) continue;
        const panel = (l, u, lo, hi, color) => rect(m2 + l * r, m2 + u * r, lo, hi, color);
        panel(-1, 1, 0, 3.25, "#253949");
        panel(-0.76, 0.76, 0.06, 2.66, "#39617a");
        for (let j of [-0.75, -0.37, 0, 0.37, 0.75]) panel(j - 9e-3, j + 9e-3, 0.06, 2.66, "#ccd7d7");
        for (let j of [-1, 0.87]) panel(j, j + 0.13, 0, 3.3, "#eeeada");
        panel(-1, 1, 2.64, 3.32, "#173754");
        panel(-1, 1, 3.32, 3.43, "#f4ede2");
        if (["hospital", "engineering", "medical"].includes(p.appearance?.style)) {
          panel(-0.95, 0.95, 3.44, 6.5, "#326889");
          for (let j = -0.9; j < 1; j += 0.2) panel(j - 7e-3, j + 7e-3, 3.44, 6.5, "#819ba9");
        }
      }
    }
    let [x, y, d] = cam([...path.at(-1), 2.45]);
    if (d > 0) {
      let u = w / 2 + f * x / d, v = Math.max(25, mid + f * y / d);
      c.fillStyle = "#ffb642";
      c.beginPath();
      c.arc(u, v, 11, 0, 7);
      c.fill();
      c.strokeStyle = "#fff";
      c.stroke();
    }
  }
  function openWalk(data, path, kn, onFrame, onClose) {
    let box = document.getElementById("walk"), canvas = box.querySelector("canvas"), slider = box.querySelector("input");
    let yaw = 0, offset = 0, eye = 1.65;
    box.onclose = onClose;
    slider.max = length(path);
    slider.value = 0;
    function paint() {
      scene(canvas, data, path, Number(slider.value), yaw, eye, offset);
      onFrame?.(+slider.value);
      box.querySelector("output").textContent = Math.round(slider.value) + " / " + Math.round(slider.max) + " m";
    }
    box.querySelector("h3").textContent = kn ? "ಅಂದಾಜು ಮಾರ್ಗ · ಮಾದರಿ ಕಟ್ಟಡಗಳು" : "Route preview · illustrative buildings";
    box.querySelector("p").textContent = kn ? "ಅಂದಾಜು ದಾರಿಗಳು. ಸ್ಥಳದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ." : "Blue line shows the planned route. Paths, facades and entrance positions are approximate. Confirm access on site.";
    slider.oninput = paint;
    box.querySelectorAll("[data-action]").forEach((b) => b.onclick = () => {
      let action = b.dataset.action;
      if (action === "left") yaw -= 0.35;
      if (action === "right") yaw += 0.35;
      if (action === "higher") eye = Math.min(12, eye + 2);
      if (action === "lower") eye = Math.max(1.65, eye - 2);
      if (action === "reset") {
        eye = 1.65;
        offset = yaw = 0;
      }
      paint();
    });
    let start2;
    canvas.onpointerdown = (e) => {
      start2 = [e.clientX, yaw];
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (start2) {
        yaw = start2[1] + (start2[0] - e.clientX) * 7e-3;
        paint();
      }
    };
    canvas.onpointerup = canvas.onpointercancel = () => start2 = null;
    paint();
    box.showModal();
  }

  // explore-campus/navigation/field.mjs
  function vaultPrefix() {
    try {
      const id = localStorage.getItem("atlas.active");
      return /^\d{13}$/.test(id) ? "atlas." + id + "." : "";
    } catch {
      return "";
    }
  }
  function routeFactors(path, leg, mode, pace = 78) {
    const metres = length(path), drive = leg ? length(leg.drive) : 0, walk = metres - drive;
    const count = turns(path).length - 1;
    const minutes = walk / (mode === "chair" ? 60 : pace) + drive / (mode === "cycle" ? 150 : 210);
    return { metres, walk, minutes, count, effort: walk > 500 || count >= 9 ? "High" : walk > 250 || count >= 5 ? "Moderate" : "Low", kcalKg: walk / 1e3 * 0.6 + (mode === "cycle" ? drive / 1e3 * 0.3 : 0) };
  }
  function routeGPX(path) {
    return '<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="SIET Atlas" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>SIET estimated route</name><trkseg>' + path.map((p) => {
      const [lat, lon] = gps(p);
      return '<trkpt lat="' + lat.toFixed(7) + '" lon="' + lon.toFixed(7) + '"/>';
    }).join("") + "</trkseg></trk></gpx>";
  }
  function diagramPDF(canvas, title, subtitle, download) {
    const page = document.createElement("canvas");
    page.width = 1600;
    page.height = 1120;
    const c = page.getContext("2d");
    c.fillStyle = "#0c2031";
    c.fillRect(0, 0, 1600, 1120);
    c.fillStyle = "#71e7c1";
    c.font = "bold 26px sans-serif";
    c.fillText("SIET    /    CAMPUS ATLAS    •    V1", 60, 58);
    c.fillStyle = "white";
    c.font = "bold 44px sans-serif";
    c.fillText(title, 60, 125, 1480);
    const scale = Math.min(1480 / canvas.width, 790 / canvas.height);
    c.drawImage(canvas, (1600 - canvas.width * scale) / 2, 155, canvas.width * scale, canvas.height * scale);
    c.font = "30px sans-serif";
    c.fillText(subtitle, 60, 1010, 1480);
    c.font = "23px sans-serif";
    c.fillStyle = "#ffd28a";
    c.fillText("Planning aid only. Estimated and unsurveyed. Check access and signage on site.", 60, 1070);
    const img = atob(page.toDataURL("image/jpeg", 0.94).split(",")[1]);
    let pdf = "%PDF-1.4\n", offset = [0];
    function object(body) {
      offset.push(pdf.length);
      pdf += offset.length - 1 + " 0 obj\n" + body + "\nendobj\n";
    }
    object("<< /Type /Catalog /Pages 2 0 R >>");
    object("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    object("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 800 560] /Resources << /XObject << /Map 4 0 R >> >> /Contents 5 0 R >>");
    object("<< /Type /XObject /Subtype /Image /Width 1600 /Height 1120 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + img.length + " >>\nstream\n" + img + "\nendstream");
    const cmd = "q 800 0 0 560 0 0 cm /Map Do Q\n";
    object("<< /Length " + cmd.length + " >>\nstream\n" + cmd + "endstream");
    const pos = pdf.length;
    pdf += "xref\n0 6\n0000000000 65535 f \n" + offset.slice(1).map((n) => String(n).padStart(10, "0") + " 00000 n \n").join("") + "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + pos + "\n%%EOF";
    download("SIET-map.pdf", Uint8Array.from(pdf, (x) => x.charCodeAt(0)), "application/pdf");
  }
  function fieldGuide(s, data) {
    let last, prior, reverse = 0, stationary = 0, lastTurn, trail = [], lastSpeed = 0;
    const state = { motion: "Waiting", warning: "", trail, heading: null };
    function reset() {
      last = prior = lastTurn = null;
      reverse = stationary = lastSpeed = 0;
      Object.assign(state, { prediction: null, heading: null, warning: "", motion: "Waiting" });
    }
    function observe(p, time, accuracy, active) {
      state.warning = "";
      state.prediction = null;
      if (s.v12?.trail) {
        trail.push({ p, time, accuracy });
        if (trail.length > 1200) trail.shift();
      }
      const dt2 = last ? (time - last.time) / 1e3 : 0;
      if (dt2 <= 0 || dt2 > 20 || accuracy > 25) {
        reset();
        if (accuracy <= 25) last = { p, time };
        else state.motion = "Weak signal";
        return;
      }
      const gap2 = dist(p, last.p), speed = gap2 / dt2;
      if (speed > 25 || gap2 > 3 && !clearLine(last.p, p, data)) {
        state.warning = "Possible GPS drift";
        state.motion = "Uncertain";
        state.heading = null;
        lastSpeed = 0;
        last = { p, time };
        return;
      }
      if (gap2 < Math.max(1.2, accuracy * 0.3) && dt2 < 4) return;
      if (speed < 0.48) {
        stationary += dt2;
        lastSpeed = 0;
        if (stationary >= 4) state.motion = "Stationary";
      } else {
        const angle = Math.atan2(p[0] - last.p[0], last.p[1] - p[1]);
        if (active && prior != null && Math.cos(angle - prior) < -0.83 && gap2 > 4) state.warning = "U-turn detected";
        prior = angle;
        state.heading = angle * 180 / Math.PI;
        lastSpeed = speed;
        stationary = 0;
        state.motion = speed > 3.2 ? "Vehicle likely" : "Walking likely";
      }
      last = { p, time };
    }
    function advance(done, prev, path, off) {
      if (off && lastTurn != null && Math.abs(prev - lastTurn) < 18) state.warning = "Possible missed turn";
      if (off) return;
      if (done < prev - 3) reverse++;
      else if (done > prev + 1) reverse = 0;
      if (reverse >= 2) state.warning = "Wrong direction? Check the route";
      lastTurn = turns(path).slice(0, -1).find(([m2]) => m2 > done)?.[0];
    }
    function predict(now) {
      const age = last ? (now - last.time) / 1e3 : 0;
      state.prediction = null;
      if (!s.v12?.predict || age < 2 || age > 8 || !lastSpeed || state.heading == null || !s.loc || s.paused) return;
      const a = state.heading * Math.PI / 180, m2 = Math.min(12, lastSpeed * age);
      const point = [last.p[0] + m2 * Math.sin(a), last.p[1] - m2 * Math.cos(a)];
      if (clearLine(last.p, point, data)) state.prediction = point;
    }
    function draw(c, project2, z) {
      const o = s.v12 || {};
      c.save();
      if (o.trail) {
        let prev;
        for (const { p, time, accuracy } of trail) {
          const [x, y] = project2(p);
          if (prev && time - prev.time < 12e3) {
            c.strokeStyle = "#53ebcf";
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(...project2(prev.p));
            c.lineTo(x, y);
            c.stroke();
          }
          if (o.heat) {
            c.fillStyle = accuracy <= 8 ? "#00d5ff44" : accuracy < 25 ? "#ffd36455" : "#ff5e7355";
            c.beginPath();
            c.arc(x, y, 10, 0, 7);
            c.fill();
          }
          prev = { p, time };
        }
      }
      if (state.prediction) {
        const [x, y] = project2(state.prediction);
        c.lineWidth = 2;
        c.strokeStyle = "white";
        c.fillStyle = "#73389c";
        c.beginPath();
        c.arc(x, y, 7, 0, 7);
        c.fill();
        c.stroke();
        c.font = "bold 12px sans-serif";
        c.fillStyle = "white";
        c.strokeStyle = "black";
        c.strokeText("Estimate", x, y - 14);
        c.fillText("Estimate", x, y - 14);
      }
      const path = s.path;
      if (path?.length > 1 && o.arrows) {
        const n = length(path), skip = z < 1 ? 100 : 50;
        for (let m2 = skip; m2 < n - 8; m2 += skip) {
          const pt2 = project2(along(path, m2)), b = project2(along(path, m2 + 3));
          c.save();
          c.translate(...pt2);
          c.rotate(Math.atan2(b[1] - pt2[1], b[0] - pt2[0]));
          c.fillStyle = "white";
          c.beginPath();
          c.moveTo(-6, -5);
          c.lineTo(6, 0);
          c.lineTo(-6, 5);
          c.lineTo(-3, 0);
          c.fill();
          c.restore();
          c.font = "bold 11px sans-serif";
          c.fillStyle = "#071923";
          c.fillRect(pt2[0] - 19, pt2[1] + 9, 38, 14);
          c.textAlign = "center";
          c.fillStyle = "white";
          c.fillText(m2 + " m", pt2[0], pt2[1] + 20);
        }
        if (!s.reduced && !s.eco) {
          c.beginPath();
          c.arc(...project2(along(path, performance.now() / 55 % Math.max(1, n))), 5, 0, 7);
          c.fillStyle = "#ffe680";
          c.fill();
          c.strokeStyle = "#173244";
          c.stroke();
        }
      }
      c.restore();
    }
    return { reset, observe, advance, predict, state, draw };
  }

  // explore-campus/tools/planner.mjs
  function closeNames(list, input) {
    const clean = (x) => String(x || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");
    const q = clean(input);
    if (q.length < 3 || q.length > 65) return [];
    function cost(label) {
      const b = clean(label);
      if (Math.abs(q.length - b.length) > 2) return 99;
      let prior, prev = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (let i = 1; i <= q.length; i++) {
        const row = [i];
        for (let j = 1; j <= b.length; j++) {
          row[j] = Math.min(row[j - 1] + 1, prev[j] + 1, prev[j - 1] + Number(q[i - 1] !== b[j - 1]));
          if (i > 1 && j > 1 && q[i - 1] === b[j - 2] && q[i - 2] === b[j - 1]) row[j] = Math.min(row[j], prior[j - 2] + 1);
        }
        prior = prev;
        prev = row;
      }
      return prev.at(-1);
    }
    return list.filter((p) => !p.restricted && !["road", "boundary"].includes(p.kind)).map((p) => [p, Math.min(...[p.name, p.kn, p.hindi, ...String(p.alias || "").split(/[,;|]/)].map(cost))]).filter(([, n]) => n <= (q.length >= 7 ? 2 : 1)).sort((a, b) => a[1] - b[1]).map(([p]) => p);
  }
  function routeCommand(text, find) {
    const str = text.trim().replace(/[?.!]+$/, "").replace(/^(?:(?:please|show|me|navigate|directions?|route|walk|take|go|drive|from|the|get)\s+)+/i, "");
    const m2 = str.match(/^(.+?)\s+(?:to|→|से)\s+(.+)$/i) || str.match(/^(.+?)\s+ಇಂದ\s+(.+?)(?:\s+ಗೆ)?$/);
    if (!m2) return null;
    const a = find(m2[1]), b = find(m2[2].replace(/^the\s+/i, "").replace(/\s+तक$/, ""));
    return a && b && a.id !== b.id ? [a, b] : null;
  }
  function orderStops(ids, cost) {
    const n = ids.length;
    if (n > 12) throw Error("Up to 12 stops");
    if (n < 2) return ids.slice();
    const size = 1 << n, dp = Array.from({ length: size }, () => Array(n).fill(Infinity));
    const parent = Array.from({ length: size }, () => Array(n).fill(-1));
    for (let i = 0; i < n; i++) dp[1 << i][i] = cost[0][i + 1];
    for (let mask = 1; mask < size; mask++) for (let i = 0; i < n; i++) if (Number.isFinite(dp[mask][i])) {
      for (let j = 0; j < n; j++) if (!(mask & 1 << j)) {
        const next = mask | 1 << j, d = dp[mask][i] + cost[i + 1][j + 1];
        if (d < dp[next][j]) {
          dp[next][j] = d;
          parent[next][j] = i;
        }
      }
    }
    const best = Math.min(...dp.at(-1));
    if (!Number.isFinite(best)) throw Error("No connected route");
    const result = [];
    for (let mask = size - 1, i = dp[mask].indexOf(best); i >= 0; ) {
      result.unshift(ids[i]);
      const prev = parent[mask][i];
      mask ^= 1 << i;
      i = prev;
    }
    return result;
  }
  function localStamp(d) {
    const z = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "T" + z(d.getHours()) + ":" + z(d.getMinutes());
  }
  function nextEntry(x, now = /* @__PURE__ */ new Date()) {
    let d = new Date(x.date);
    if (x.repeat && d < now) {
      d = new Date(now);
      d.setHours(+x.time.slice(0, 2), +x.time.slice(3, 5), 0, 0);
      d.setDate(d.getDate() + (x.day - d.getDay() + 7) % 7);
      if (d < now) d.setDate(d.getDate() + 7);
    }
    return d;
  }
  function clashes(schedule) {
    const bad = /* @__PURE__ */ new Set(), end = (d, x) => +d + (x.duration || 60) * 6e4;
    schedule.forEach((x, i) => schedule.slice(0, i).forEach((y, j) => {
      let t = new Date(Math.max(+new Date(x.date), +new Date(y.date)) - 864e5);
      let a = nextEntry(x, t), b = nextEntry(y, t);
      if (+a < end(b, y) && +b < end(a, x)) {
        bad.add(i);
        bad.add(j);
      }
    }));
    return bad;
  }
  function calendarText(schedule, at2) {
    const safe = (v) => String(v).replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/[;,]/g, "\\$&");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SIET//Campus Atlas//EN"];
    for (const [i, x] of schedule.entries()) {
      const when = x.date.slice(0, 16).replace(/[-:]/g, "") + "00";
      lines.push("BEGIN:VEVENT", "UID:" + when + "-" + x.place + "-" + i + "@siet-atlas", "DTSTAMP:" + (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z", "DTSTART:" + when, "DURATION:PT" + (x.duration || 60) + "M", "SUMMARY:" + safe(x.title), "LOCATION:" + safe(at2(x.place).name), "X-SIET-KIND:" + x.type, ...x.repeat ? ["RRULE:FREQ=WEEKLY"] : [], "END:VEVENT");
    }
    return [...lines, "END:VCALENDAR", ""].join("\r\n");
  }
  function readCalendar(text, places) {
    const events = [], parts = text.replace(/\r?\n[ \t]/g, "").split(/BEGIN:VEVENT\r?\n/i).slice(1);
    if (parts.length > 500) throw Error("Too many events");
    for (const block of parts) {
      const fields = {};
      for (const line of block.split(/END:VEVENT/i)[0].split(/\r?\n/)) {
        const m2 = line.match(/^([A-Z-]+)(?:;([^:]*))?:(.*)$/i);
        if (m2) fields[m2[1].toUpperCase()] = { v: m2[3].replace(/\\([\\,;n])/g, (_, c) => c === "n" ? " " : c), params: m2[2] };
      }
      const val = (k) => fields[k]?.v || "";
      const time = (k) => {
        const s = val(k).match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(?:\d\d)?(Z?)$/);
        if (!s) return NaN;
        const zone = fields[k].params?.match(/TZID=([^;]+)/)?.[1];
        if (zone && zone !== "Asia/Kolkata" && zone !== Intl.DateTimeFormat().resolvedOptions().timeZone) return NaN;
        return /* @__PURE__ */ new Date(s[1] + "-" + s[2] + "-" + s[3] + "T" + s[4] + ":" + s[5] + (s[6] || (zone === "Asia/Kolkata" ? "+05:30" : "")));
      };
      const d = time("DTSTART"), title = val("SUMMARY").trim().slice(0, 120);
      const place = places.find((p) => [p.name, p.kn, p.hindi].some((v) => v && v.toLowerCase() === val("LOCATION").trim().toLowerCase()));
      if (!place || !isFinite(+d) || !title || val("RRULE") && !/^FREQ=WEEKLY(;INTERVAL=1)?$/i.test(val("RRULE"))) continue;
      const date = localStamp(d), type = ["Class", "Exam", "Event"].includes(val("X-SIET-KIND")) ? val("X-SIET-KIND") : "Event";
      const dur = val("DURATION").match(/^PT(?:(\d+)H)?(?:(\d+)M)?$/);
      const duration = Math.max(1, Math.min(1440, Math.round((time("DTEND") - d) / 6e4) || (+dur?.[1] || 0) * 60 + (+dur?.[2] || 0) || 60));
      events.push({ date, title, day: d.getDay(), time: date.slice(11), type, place: place.id, repeat: !!val("RRULE"), duration });
    }
    return { events, skipped: parts.length - events.length };
  }

  // explore-campus/navigation/trip.mjs
  function tripMonitor(s, data) {
    let last, until = 0, wake, acquiring = false, desired = false, record, api;
    const el = (id) => document.getElementById(id);
    const get = () => api?.stats();
    function timer() {
      const out = el("countdown");
      if (!out || !until || s.paused) return;
      const left = Math.max(0, Math.ceil((until - Date.now()) / 1e3));
      out.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
    }
    setInterval(timer, 1e3);
    async function lock(on2) {
      desired = on2;
      if (!on2 || document.hidden) {
        wake?.release().catch(() => {
        });
        wake = null;
        return;
      }
      if (!navigator.wakeLock || wake || acquiring) return;
      acquiring = true;
      try {
        const request = await navigator.wakeLock.request("screen");
        if (!desired || document.hidden) await request.release();
        else {
          wake = request;
          request.addEventListener("release", () => {
            if (wake === request) wake = null;
          });
        }
      } catch {
      } finally {
        acquiring = false;
      }
    }
    document.addEventListener("visibilitychange", () => lock(desired));
    function observe(point, t, accuracy, walking) {
      const log = get();
      if (!log || !walking || s.paused || accuracy > 12) {
        last = null;
        return;
      }
      if (!last) {
        last = { point, t, accuracy };
        return;
      }
      const dt2 = (t - last.t) / 1e3, d = dist(point, last.point);
      if (dt2 <= 0) return;
      if (dt2 < 2 || dt2 < 20 && d < Math.max(3, accuracy, last.accuracy)) return;
      if (dt2 <= 30 && d / dt2 >= 0.45 && d / dt2 < 2.45 && clearLine(last.point, point, data)) {
        const day = localStamp(new Date(t)).slice(0, 10);
        log.days[day] = Math.round((log.days[day] || 0) + d);
        log.pace = log.pace ? log.pace * 0.85 + d / dt2 * 9 : d / dt2 * 60;
        api.persist();
      }
      last = { point, t, accuracy };
    }
    function deviation(destination, metres) {
      const log = get();
      if (!log || destination.id < 0) return;
      log.deviations.unshift({ id: destination.id, time: Date.now(), gap: Math.round(metres) });
      log.deviations.length = Math.min(20, log.deviations.length);
      api.persist();
    }
    function visit(place) {
      const log = get();
      if (log && place.id > 0) {
        log.visits[place.id] = (log.visits[place.id] || 0) + 1;
        api.persist();
      }
    }
    function update(rem, total, minutes, moving) {
      until = moving ? Date.now() + minutes * 6e4 : 0;
      if (el("completion")) el("completion").textContent = Math.min(100, Math.max(0, Math.floor((total - rem) * 100 / total))) + "%";
      if (el("remain")) {
        el("remain").max = total;
        el("remain").value = Math.max(0, rem);
      }
      timer();
    }
    return {
      attach: (x) => api = x,
      observe,
      visit,
      deviation,
      update,
      lock,
      pace: () => get()?.pace || 78,
      hold() {
        last = null;
        until = 0;
        if (el("countdown")) el("countdown").textContent = "—";
      },
      reset() {
        last = null;
        until = 0;
        record = null;
        lock(false);
      },
      remember(p) {
        if (p) record = [...p];
      },
      origin: () => record,
      get awake() {
        return !!wake;
      }
    };
  }

  // frontend/i18n/strings.mjs
  var dict = {
    "Estimated entrances": "ಅಂದಾಜು ಪ್ರವೇಶಗಳು",
    "Ground preview": "ನೆಲಮಟ್ಟದ ನೋಟ",
    "Review satellite view": "ಉಪಗ್ರಹ ನೋಟ",
    "Confidence": "ವಿಶ್ವಾಸ",
    "very low": "ಅತಿ ಕಡಿಮೆ",
    "low": "ಕಡಿಮೆ",
    "moderate": "ಮಧ್ಯಮ",
    "Route includes estimates. Confirm access on site.": "ಮಾರ್ಗ ಅಂದಾಜಿನಲ್ಲಿದೆ. ಸ್ಥಳದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.",
    "Near estimated entrance": "ಅಂದಾಜು ಪ್ರವೇಶದ ಬಳಿ",
    "Avoid estimated junctions and approaches": "ಅಂದಾಜು ಸಂಪರ್ಕ ಮತ್ತು ದಾರಿಗಳನ್ನು ತಪ್ಪಿಸಿ",
    "Entrance": "ಪ್ರವೇಶ",
    "Near entrance": "ಪ್ರವೇಶದ ಬಳಿ",
    "Estimated approach": "ಅಂದಾಜು ಪ್ರವೇಶ ಮಾರ್ಗ",
    "Surveyed entrance": "ಪರಿಶೀಲಿಸಿದ ಪ್ರವೇಶ",
    "paths": "ದಾರಿಗಳು",
    "entrances": "ಪ್ರವೇಶಗಳು",
    "Campus Atlas": "ಆವರಣ ನಕ್ಷೆ",
    "Settings": "ಆಯ್ಕೆಗಳು",
    "Estimated roads": "ಅಂದಾಜು ರಸ್ತೆಗಳು",
    "Junction gaps": "ಸಂಪರ್ಕ ಅಂತರ",
    "Road stop": "ರಸ್ತೆ ನಿಲ್ದಾಣ",
    "Left": "ಎಡಕ್ಕೆ",
    "Right": "ಬಲಕ್ಕೆ",
    "From": "ಪ್ರಾರಂಭ",
    "Walk": "ನಡಿಗೆ",
    "Car": "ಕಾರು",
    "Wheelchair": "ಗಾಲಿಕುರ್ಚಿ",
    "Bike": "ಮೋಟಾರ್ ಬೈಕ್",
    "Start": "ಪ್ರಾರಂಭಿಸಿ",
    "Stop": "ನಿಲ್ಲಿಸಿ",
    "Places": "ಸ್ಥಳಗಳು",
    "Voice": "ಧ್ವನಿ",
    "Layers": "ಪದರಗಳು",
    "building": "ಕಟ್ಟಡ",
    "sports": "ಕ್ರೀಡೆ",
    "road": "ರಸ್ತೆ",
    "parking": "ಪಾರ್ಕಿಂಗ್",
    "park": "ಉದ್ಯಾನ",
    "labels": "ಹೆಸರುಗಳು",
    "Live position": "ಪ್ರಸ್ತುತ ಸ್ಥಳ",
    "East road end": "ಪೂರ್ವ ರಸ್ತೆ ತುದಿ",
    "West road end": "ಪಶ್ಚಿಮ ರಸ್ತೆ ತುದಿ",
    "No verified route for this mode": "ಈ ವಿಧಾನಕ್ಕೆ ಪರಿಶೀಲಿಸಿದ ಮಾರ್ಗವಿಲ್ಲ",
    "Avoid estimated junctions": "ಅಂದಾಜು ಸಂಪರ್ಕಗಳನ್ನು ತಪ್ಪಿಸಿ",
    "Large text": "ದೊಡ್ಡ ಅಕ್ಷರ",
    "High contrast": "ಹೆಚ್ಚಿನ ವ್ಯತಿರಿಕ್ತತೆ",
    "Reduced motion": "ಕಡಿಮೆ ಚಲನೆ",
    "Heading up": "ದಿಕ್ಕಿನ ಕಡೆಗೆ",
    "Report an issue": "ಸಮಸ್ಯೆ ವರದಿ",
    "Send": "ಕಳುಹಿಸಿ",
    "No results": "ಫಲಿತಾಂಶವಿಲ್ಲ",
    "Route changed": "ಮಾರ್ಗ ಬದಲಾಗಿದೆ",
    "Road stop reached": "ರಸ್ತೆ ನಿಲ್ದಾಣ ತಲುಪಿದೆ",
    "GPS unavailable · Choose a start": "ಜಿಪಿಎಸ್ ಲಭ್ಯವಿಲ್ಲ · ಪ್ರಾರಂಭ ಆರಿಸಿ",
    "Outside campus": "ಆವರಣದ ಹೊರಗೆ",
    "Weak GPS": "ದುರ್ಬಲ ಜಿಪಿಎಸ್",
    "Too far from road": "ರಸ್ತೆಯಿಂದ ದೂರ",
    "Shortest": "ಕಡಿಮೆ ದೂರ",
    "Alternative": "ಪರ್ಯಾಯ",
    "Upcoming turns": "ಮುಂದಿನ ತಿರುವುಗಳು",
    "No surveyed entrance": "ಪ್ರವೇಶದ್ವಾರ ಖಚಿತವಾಗಿಲ್ಲ",
    "Search places": "ಸ್ಥಳಗಳನ್ನು ಹುಡುಕಿ",
    "No connected route": "ಸಂಪರ್ಕವಿಲ್ಲ",
    "Unmapped gap": "ದಾಖಲಾಗದ ಅಂತರ",
    "Photos": "ಚಿತ್ರಗಳು",
    "Use as start": "ಆರಂಭವಾಗಿ ಬಳಸಿ",
    "Same road stop": "ಅದೇ ರಸ್ತೆ ನಿಲ್ದಾಣ",
    "Manual preview": "ಮಾರ್ಗ ಪೂರ್ವವೀಕ್ಷಣೆ",
    "GPS required for live progress": "ನೇರ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಜಿಪಿಎಸ್ ಅಗತ್ಯ",
    "Road only": "ರಸ್ತೆ ಮಾತ್ರ",
    "GPS pending": "ಸ್ಥಳ ಹುಡುಕಲಾಗುತ್ತಿದೆ",
    "Turn guidance": "ತಿರುವಿನ ಸೂಚನೆ",
    "East portico": "ಪೂರ್ವ ಮುಖಮಂಟಪ",
    "Shared entrance": "ಹಂಚಿಕೆಯ ಪ್ರವೇಶ",
    "Fountain lobby": "ಕಾರಂಜಿ ಮುಖ್ಯ ಪ್ರವೇಶ",
    "Fountain court": "ಕಾರಂಜಿ ಅಂಗಳ",
    "North courtyard": "ಉತ್ತರ ಅಂಗಳ",
    "Central door": "ಮಧ್ಯದ ಬಾಗಿಲು",
    "West door": "ಪಶ್ಚಿಮ ಬಾಗಿಲು",
    "East door": "ಪೂರ್ವ ಬಾಗಿಲು",
    "fountain": "ಕಾರಂಜಿ",
    "KML gate": "ಕೆಎಂಎಲ್ ಪ್ರವೇಶದ್ವಾರ",
    "Mapped approach": "ನಕ್ಷೆಯ ಪ್ರವೇಶ ಮಾರ್ಗ",
    "Gate footprint supplied in KML. Arch details inferred from photos.": "ಪ್ರವೇಶದ್ವಾರದ ಸ್ಥಾನ ಕೆಎಂಎಲ್ ಆಧಾರಿತ. ಕಮಾನಿನ ವಿವರಗಳು ಚಿತ್ರ ಆಧಾರಿತ.",
    "All places": "ಎಲ್ಲ ಸ್ಥಳಗಳು",
    "Fit campus": "ಪೂರ್ಣ ಆವರಣ",
    "Zoom in": "ದೊಡ್ಡದಾಗಿ",
    "Zoom out": "ಚಿಕ್ಕದಾಗಿ",
    "Rotate": "ತಿರುಗಿಸಿ",
    "Face north": "ಉತ್ತರ ದಿಕ್ಕು",
    "Close": "ಮುಚ್ಚಿ",
    "Campus map": "ಆವರಣ ನಕ್ಷೆ",
    "Virtual campus": "ಆಭಾಸಿ ಆವರಣ",
    "Travel mode": "ಸಂಚಾರ ವಿಧಾನ",
    "Distance along route": "ಮಾರ್ಗದ ದೂರ",
    "Turn left": "ಎಡಕ್ಕೆ ತಿರುಗಿ",
    "Turn right": "ಬಲಕ್ಕೆ ತಿರುಗಿ",
    "Raise camera": "ಕ್ಯಾಮೆರಾ ಮೇಲಕ್ಕೆ",
    "Lower camera": "ಕ್ಯಾಮೆರಾ ಕೆಳಕ್ಕೆ",
    "Reset camera": "ಕ್ಯಾಮೆರಾ ಮರುಹೊಂದಿಸಿ",
    "Select a destination": "ಗಮ್ಯಸ್ಥಳ ಆರಿಸಿ",
    "GPS off": "ಜಿಪಿಎಸ್ ಆಫ್",
    "Location denied · select a start": "ಸ್ಥಳಕ್ಕೆ ಅನುಮತಿ ಇಲ್ಲ · ಪ್ರಾರಂಭ ಆರಿಸಿ",
    "Locate me": "ನನ್ನ ಸ್ಥಳ ಹುಡುಕಿ",
    "GPS timed out": "ಜಿಪಿಎಸ್ ಅವಧಿ ಮುಗಿದಿದೆ",
    "Bicycle": "ಸೈಕಲ್",
    "Category": "ವರ್ಗ",
    "To": "ಗಮ್ಯಸ್ಥಳ",
    "gate": "ಮುಖ್ಯ ಪ್ರವೇಶ",
    "wall": "ಆವರಣ ಗೋಡೆ",
    "green": "ಮರಗಳು",
    "walkway": "ಕಾಲುದಾರಿ",
    "drive": "ವಾಹನ ದಾರಿ",
    "stairs": "ಮೆಟ್ಟಿಲು",
    "ramp": "ಇಳಿಜಾರು",
    "Park and walk": "ನಿಲ್ಲಿಸಿ ಮತ್ತು ನಡೆಯಿರಿ",
    "Walk to road": "ರಸ್ತೆಗೆ ನಡೆಯಿರಿ",
    "Start driving": "ವಾಹನದಲ್ಲಿ ಮುಂದುವರಿಯಿರಿ",
    "Admin": "ನಿರ್ವಹಣೆ",
    "Aerial": "ವೈಮಾನಿಕ ನೋಟ",
    "Drag to orbit · Scroll to zoom": "ತಿರುಗಿಸಲು ಎಳೆಯಿರಿ · ಜೂಮ್ ಮಾಡಲು ಸ್ಕ್ರಾಲ್ ಮಾಡಿ",
    "North lobby": "ಉತ್ತರ ಮುಖ್ಯ ಸಭಾಂಗಣ",
    "South frontage": "ದಕ್ಷಿಣ ಮುಖ",
    "South touchline": "ದಕ್ಷಿಣ ಅಂಚು",
    "South forecourt": "ದಕ್ಷಿಣ ಮುಂಭಾಗ",
    "North parking access": "ಉತ್ತರ ಪಾರ್ಕಿಂಗ್ ದಾರಿ",
    "West frontage": "ಪಶ್ಚಿಮ ಮುಖ",
    "North sideline": "ಉತ್ತರ ಅಂಚು",
    "North frontage": "ಉತ್ತರ ಮುಖ",
    "West courtyard": "ಪಶ್ಚಿಮ ಅಂಗಳ",
    "East side": "ಪೂರ್ವ ಭಾಗ",
    "Southeast frontage": "ಆಗ್ನೇಯ ಮುಖ",
    "North end": "ಉತ್ತರ ತುದಿ",
    "North forecourt": "ಉತ್ತರ ಮುಂಭಾಗ",
    "West path": "ಪಶ್ಚಿಮ ದಾರಿ",
    "North touchline": "ಉತ್ತರ ಅಂಚು",
    "Check ramps, gradients and kerbs before travelling.": "ಪ್ರಯಾಣಕ್ಕೆ ಮೊದಲು ಇಳಿಜಾರು ಮತ್ತು ರಸ್ತೆ ಅಂಚು ಪರಿಶೀಲಿಸಿ.",
    "Estimated vehicle access · confirm permission and signs": "ವಾಹನ ಪ್ರವೇಶ ಅಂದಾಜು · ಅನುಮತಿ ಹಾಗೂ ಸೂಚನೆ ಪರಿಶೀಲಿಸಿ",
    "Parking reached · continue on foot": "ಪಾರ್ಕಿಂಗ್ ತಲುಪಿದೆ · ನಡೆದು ಹೋಗಿ",
    "Photo unavailable": "ಚಿತ್ರ ಲಭ್ಯವಿಲ್ಲ",
    "Details": "ವಿವರಗಳು",
    "Issue": "ಸಮಸ್ಯೆ",
    "Sent for review": "ಪರಿಶೀಲನೆಗೆ ಕಳುಹಿಸಲಾಗಿದೆ",
    "Please enter a message": "ಸಂದೇಶ ನಮೂದಿಸಿ",
    "Could not send · retry": "ಕಳುಹಿಸಲು ಆಗಲಿಲ್ಲ · ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    "Report server": "ವರದಿ ಸರ್ವರ್",
    "Estimated gate based on the road end and photos 7–8.": "ರಸ್ತೆಯ ತುದಿ ಮತ್ತು ೭–೮ ಚಿತ್ರಗಳ ಆಧಾರದ ಮೇಲೆ ಅಂದಾಜಿಸಿದ ಪ್ರವೇಶ.",
    "Building position from KML. Access is inferred.": "ಕಟ್ಟಡದ ಸ್ಥಾನ ಕೆಎಂಎಲ್ ಆಧಾರಿತ. ಪ್ರವೇಶ ಅಂದಾಜು.",
    "Route preview": "ಮಾರ್ಗ ಪೂರ್ವವೀಕ್ಷಣೆ",
    "Start here": "ಇಲ್ಲಿಂದ ಪ್ರಾರಂಭಿಸಿ",
    "Pause": "ವಿರಾಮ",
    "Play": "ಚಾಲನೆ",
    "No movement data": "ಚಲನೆಯ ಮಾಹಿತಿ ಇಲ್ಲ",
    "Report saved": "ವರದಿ ಉಳಿಸಲಾಗಿದೆ",
    "Location lost · retry GPS": "ಸ್ಥಳ ಸಿಗುತ್ತಿಲ್ಲ · ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    "Approach only": "ಪ್ರವೇಶ ಮಾರ್ಗ ಮಾತ್ರ",
    "Choose a start": "ಪ್ರಾರಂಭ ಆರಿಸಿ",
    "Review access": "ಪ್ರವೇಶ ಪರಿಶೀಲಿಸಿ",
    "Photo": "ಚಿತ್ರ",
    "floors": "ಮಹಡಿಗಳು",
    "Arrival": "ಆಗಮನ",
    "Center on location": "ನನ್ನ ಸ್ಥಳ ತೋರಿಸಿ",
    "Street map": "ರಸ್ತೆ ನಕ್ಷೆ",
    "Street map unavailable": "ರಸ್ತೆ ನಕ್ಷೆ ಲಭ್ಯವಿಲ್ಲ",
    "Forward": "ಮುಂದೆ",
    "Back": "ಹಿಂದೆ",
    "Wheelchair · unverified": "ಗಾಲಿಕುರ್ಚಿ · ಪರಿಶೀಲಿಸಿಲ್ಲ",
    "Unverified wheelchair route. Ramps, steps, slopes and kerbs have not been surveyed.": "ಗಾಲಿಕುರ್ಚಿ ಮಾರ್ಗ ಪರಿಶೀಲಿಸಿಲ್ಲ. ಇಳಿಜಾರು, ಮೆಟ್ಟಿಲು ಮತ್ತು ರಸ್ತೆ ಅಂಚುಗಳ ಮಾಹಿತಿ ಖಚಿತವಾಗಿಲ್ಲ.",
    "Surveyed routes unavailable. At least two places need surveyed entrances.": "ಪರಿಶೀಲಿಸಿದ ಮಾರ್ಗಗಳು ಲಭ್ಯವಿಲ್ಲ. ಕನಿಷ್ಠ ಎರಡು ಸ್ಥಳಗಳ ಪ್ರವೇಶಗಳನ್ನು ಪರಿಶೀಲಿಸಬೇಕು.",
    "I’ve parked": "ವಾಹನ ನಿಲ್ಲಿಸಿದ್ದೇನೆ",
    "I’ve arrived": "ತಲುಪಿದ್ದೇನೆ",
    "End guidance and mark this trip as arrived?": "ಮಾರ್ಗದರ್ಶನ ಮುಗಿಸಿ ತಲುಪಿದ್ದಾಗಿ ಗುರುತಿಸಬೇಕೇ?",
    "Arrival confirmed by you": "ನೀವು ತಲುಪಿರುವುದನ್ನು ಖಚಿತಪಡಿಸಿದ್ದೀರಿ",
    "Walking from parking": "ವಾಹನ ನಿಲ್ದಾಣದಿಂದ ನಡಿಗೆ",
    "Waiting for a walking position": "ನಡಿಗೆಯ ಸ್ಥಳಕ್ಕಾಗಿ ಕಾಯಲಾಗುತ್ತಿದೆ",
    "On the walking route? Confirm parking to continue on foot.": "ನಡಿಗೆ ದಾರಿಯಲ್ಲಿದ್ದೀರಾ? ವಾಹನ ನಿಲ್ಲಿಸಿದ್ದನ್ನು ಖಚಿತಪಡಿಸಿ.",
    "Driving to parking": "ವಾಹನ ನಿಲ್ದಾಣದ ಕಡೆಗೆ",
    "Driving": "ವಾಹನ ಪ್ರಯಾಣ",
    "No surveyed route for this trip": "ಈ ಪ್ರಯಾಣಕ್ಕೆ ಪರಿಶೀಲಿಸಿದ ಮಾರ್ಗವಿಲ್ಲ",
    "Last known position · waiting for GPS": "ಕೊನೆಯ ತಿಳಿದ ಸ್ಥಳ · ಜಿಪಿಎಸ್ ನಿರೀಕ್ಷೆ",
    "Location denied": "ಸ್ಥಳಕ್ಕೆ ಅನುಮತಿ ಇಲ್ಲ",
    "Retry GPS": "ಜಿಪಿಎಸ್ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    "GPS needs a secure page": "ಜಿಪಿಎಸ್‌ಗೆ ಸುರಕ್ಷಿತ ಪುಟ ಬೇಕು",
    "Location blocked by page policy": "ಪುಟವು ಸ್ಥಳದ ಪ್ರವೇಶವನ್ನು ನಿರ್ಬಂಧಿಸಿದೆ",
    "GPS unavailable": "ಜಿಪಿಎಸ್ ಲಭ್ಯವಿಲ್ಲ",
    "Too far from road · position shown": "ರಸ್ತೆಯಿಂದ ದೂರ · ಸ್ಥಳ ಕಾಣುತ್ತಿದೆ",
    "Save report": "ವರದಿ ಉಳಿಸಿ",
    "No server configured. Save the report on this device or enter a server address.": "ಸರ್ವರ್ ಇಲ್ಲ. ವರದಿಯನ್ನು ಇಲ್ಲಿ ಉಳಿಸಿ ಅಥವಾ ಸರ್ವರ್ ವಿಳಾಸ ನಮೂದಿಸಿ.",
    "Saved locally. Not sent.": "ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ಕಳುಹಿಸಿಲ್ಲ.",
    "Use a valid HTTPS server address.": "ಸರಿಯಾದ HTTPS ಸರ್ವರ್ ವಿಳಾಸ ಬಳಸಿ."
  };

  // frontend/i18n/locale.mjs
  var hindiPlaces = "परिसर|दुर्गांबा मंदिर|हॉकी मैदान|अस्पताल|पार्किंग|कैंटीन|बास्केटबॉल कोर्ट|पॉलिटेक्निक|इंजीनियरिंग|एमबीए|पुराना छात्रावास|बॉयज़ मेस|नया छात्रावास|नर्सिंग|आईटीआई|एएचएस|फुटबॉल मैदान|मेस|उत्तरी क्वार्टर|पश्चिमी क्वार्टर|मेडिकल छात्रावास (छात्राएँ)|मेडिकल कॉलेज|स्टाफ क्वार्टर|छात्रावास (छात्राएँ)|पश्चिम सड़क|दक्षिण सड़क|पार्क सड़क|पार्क|उत्तर पूर्व सड़क|उत्तर सड़क|लिंक रोड|मैदान|इंजीनियरिंग प्रवेश द्वार|मेडिकल प्रवेश द्वार||फव्वारा".split("|");
  var hindi = {
    "Campus Atlas": "परिसर मानचित्र",
    Settings: "सेटिंग्स",
    "Search places": "स्थान खोजें",
    "All places": "सभी स्थान",
    Places: "स्थान",
    "Select a destination": "गंतव्य चुनें",
    From: "प्रस्थान",
    To: "गंतव्य",
    "Travel mode": "यात्रा का साधन",
    Entrance: "प्रवेश",
    "Live position": "वर्तमान स्थान",
    Walk: "पैदल",
    Car: "कार",
    Bike: "मोटरसाइकिल",
    Bicycle: "साइकिल",
    "Wheelchair · unverified": "व्हीलचेयर · अपुष्ट",
    "Estimated roads": "अनुमानित सड़कें",
    "Estimated entrances": "अनुमानित प्रवेश द्वार",
    "Route includes estimates. Confirm access on site.": "मार्ग अनुमानित है। मौके पर प्रवेश की पुष्टि करें।",
    "Ground preview": "मार्ग का पूर्वावलोकन",
    Start: "शुरू करें",
    Stop: "रोकें",
    Left: "बाएँ",
    Right: "दाएँ",
    Arrival: "आगमन",
    Shortest: "सबसे छोटा",
    Alternative: "वैकल्पिक",
    "Upcoming turns": "आगे के मोड़",
    "Use as start": "यहाँ से चलें",
    "Locate me": "मेरा स्थान",
    "Retry GPS": "फिर से प्रयास करें",
    "Estimated approach": "अनुमानित रास्ता",
    "Near estimated entrance": "अनुमानित प्रवेश के पास",
    "I’ve parked": "मैंने पार्क कर दिया",
    "I’ve arrived": "मैं पहुँच गया",
    "Driving to parking": "पार्किंग की ओर",
    "Walking from parking": "पार्किंग से पैदल",
    "Park and walk": "पार्क करें और पैदल चलें",
    "GPS pending": "स्थान खोज रहे हैं",
    "GPS off": "जीपीएस बंद",
    "Location denied": "स्थान की अनुमति नहीं मिली",
    "Weak GPS": "कमज़ोर जीपीएस",
    "No connected route": "मार्ग उपलब्ध नहीं",
    "Manual preview": "मार्ग का पूर्वावलोकन",
    "Report an issue": "समस्या बताएँ",
    Details: "विवरण",
    Send: "भेजें",
    "Save report": "रिपोर्ट सहेजें",
    "No results": "कोई परिणाम नहीं",
    "High contrast": "उच्च कंट्रास्ट",
    "Large text": "बड़े अक्षर",
    "Reduced motion": "कम गति",
    Voice: "आवाज़",
    Layers: "परतें",
    building: "भवन",
    road: "सड़क",
    park: "पार्क",
    sports: "खेल",
    parking: "पार्किंग",
    fountain: "फव्वारा",
    gate: "द्वार",
    floors: "मंज़िलें",
    Close: "बंद करें",
    Play: "चलाएँ",
    Pause: "रोकें",
    paths: "रास्ते",
    labels: "नाम",
    wall: "दीवार",
    entrances: "प्रवेश",
    green: "हरियाली",
    "Street map": "सड़क मानचित्र",
    "Route changed": "मार्ग बदल गया",
    "Outside campus": "परिसर के बाहर",
    "No surveyed route for this trip": "इस यात्रा के लिए सत्यापित मार्ग नहीं है",
    "Unverified wheelchair route. Ramps, steps, slopes and kerbs have not been surveyed.": "व्हीलचेयर मार्ग अपुष्ट है। रैंप, सीढ़ियों, ढलान और किनारों का सर्वेक्षण नहीं हुआ है।",
    "Avoid estimated junctions and approaches": "अनुमानित जंक्शन और रास्ते छोड़ें",
    "End guidance and mark this trip as arrived?": "मार्गदर्शन समाप्त करें और पहुँच की पुष्टि करें?",
    "Road stop": "सड़क पड़ाव",
    "Mapped approach": "मानचित्र पर रास्ता",
    "Walk to road": "सड़क तक पैदल जाएँ",
    "Start driving": "वाहन चलाएँ",
    "Heading up": "यात्रा की दिशा ऊपर",
    "Zoom in": "बड़ा करें",
    "Zoom out": "छोटा करें",
    "Center on location": "वर्तमान स्थान दिखाएँ",
    "Fit campus": "पूरा परिसर",
    Tools: "साधन"
  };
  Object.assign(hindi, {
    "Check the estimated exit. Distance starts there. Live directions are available once GPS finds a mapped path.": "अनुमानित निकास जाँचें। दूरी वहीं से है। जीपीएस मानचित्र पर रास्ते से जुड़ने पर लाइव मार्गदर्शन शुरू होगा।",
    "Preview from an exit": "निकास से मार्ग देखें",
    "Choose your building and exit": "अपना भवन और निकास चुनें",
    "No connected route from this exit. Try another exit.": "इस निकास से रास्ता उपलब्ध नहीं है। दूसरा निकास चुनें।",
    "No eligible exit with the current travel and access settings.": "इन सेटिंग के साथ कोई उपयुक्त निकास उपलब्ध नहीं है।",
    "This is the selected building. Indoor directions are unavailable.": "आप चुने गए भवन में हैं। कमरे का मार्ग यहाँ उपलब्ध नहीं है।",
    "Turn on device location and allow your browser to use it.": "डिवाइस पर स्थान चालू करें और ब्राउज़र को अनुमति दें।",
    "Turn on Location. In Android, allow your browser to use precise location while using the app.": "स्थान चालू करें। एंड्रॉयड पर ब्राउज़र को सटीक स्थान की अनुमति दें।",
    "Open site controls beside the address bar, set Location to Allow and retry.": "साइट की सेटिंग में स्थान की अनुमति देकर दोबारा प्रयास करें।",
    "Your location is visible. Move to a mapped path or choose a nearby starting place.": "आपका स्थान दिख रहा है। नक्शे पर बने रास्ते पर जाएँ या पास का आरंभ स्थान चुनें।",
    "Approximate location. Navigation needs accuracy of 25 m or better. Try outdoors.": "स्थान अनुमानित है। 25 मीटर या बेहतर सटीकता चाहिए। बाहर प्रयास करें।",
    "Waiting for a fresh position. Try outdoors with a clear view of the sky.": "नए स्थान की प्रतीक्षा है। खुले आसमान के नीचे प्रयास करें।",
    "Your device reports a point outside the campus boundary. Check precise location and try outdoors.": "आपका स्थान परिसर से बाहर दिख रहा है। सटीक स्थान की सेटिंग जाँचें।",
    "GPS unavailable": "जीपीएस उपलब्ध नहीं",
    "GPS timed out": "जीपीएस समय सीमा समाप्त",
    "GPS needs a secure page": "जीपीएस के लिए सुरक्षित पृष्ठ चाहिए",
    "GPS required for live progress": "लाइव मार्गदर्शन के लिए जीपीएस आवश्यक है",
    "Waiting for a walking position": "पैदल चलने के लिए स्थान की प्रतीक्षा",
    "Surveyed routes unavailable. At least two places need surveyed entrances.": "सर्वेक्षण वाले रास्ते उपलब्ध नहीं हैं। कम से कम दो स्थानों के प्रवेश का सत्यापन आवश्यक है।",
    "Driving": "वाहन में",
    "Surveyed entrance": "सत्यापित प्रवेश",
    "Near entrance": "प्रवेश के पास",
    "On the walking route? Confirm parking to continue on foot.": "पैदल रास्ते पर हैं? पार्किंग की पुष्टि करें।",
    "Estimated vehicle access · confirm permission and signs": "अनुमानित वाहन मार्ग · अनुमति और संकेत जाँचें",
    "Parking reached · continue on foot": "पार्किंग पहुँच गए · अब पैदल जाएँ",
    "Arrival confirmed by you": "आपने पहुँच की पुष्टि की",
    "Last known position · waiting for GPS": "अंतिम स्थान · जीपीएस की प्रतीक्षा",
    "Report server": "रिपोर्ट सर्वर",
    "No server configured. Save the report on this device or enter a server address.": "सर्वर निर्धारित नहीं है। रिपोर्ट डिवाइस पर सहेजें या सर्वर का पता लिखें।",
    "Saved locally. Not sent.": "डिवाइस पर सहेजा। भेजा नहीं गया।",
    "Too far from road · position shown": "सड़क से दूर · स्थान दिखाया गया",
    "Photo": "तस्वीर",
    "Review satellite view": "उपग्रह दृश्य",
    "Entrance": "प्रवेश द्वार",
    "walkway": "पैदल मार्ग",
    "drive": "वाहन मार्ग",
    "stairs": "सीढ़ियाँ",
    "ramp": "रैंप"
  });

  // frontend/i18n/campus.mjs
  var language16 = `
Unable to complete this action. Try again or switch to 2D.|ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ 2D ಬಳಸಿ.|दोबारा कोशिश करें या 2D चुनें।
Campus workspace|ಆವರಣ ಕಾರ್ಯಸ್ಥಳ|परिसर कार्यक्षेत्र
Map tools|ನಕ್ಷೆಯ ಸಾಧನಗಳು|नक्शे के साधन
My campus|ನನ್ನ ಆವರಣ|मेरा परिसर
Find a place or tool|ಸ್ಥಳ ಅಥವಾ ಸಾಧನ ಹುಡುಕಿ|स्थान या साधन खोजें
Route studio|ಮಾರ್ಗ ವಿನ್ಯಾಸ|मार्ग स्टूडियो
Walking range|ನಡಿಗೆಯ ವ್ಯಾಪ್ತಿ|पैदल पहुँच
GPS assistant|ಜಿಪಿಎಸ್ ಸಹಾಯಕ|जीपीएस सहायक
Display & access|ಪ್ರದರ್ಶನ ಮತ್ತು ಪ್ರವೇಶ|प्रदर्शन और पहुँच
System health|ವ್ಯವಸ್ಥೆಯ ಸ್ಥಿತಿ|सिस्टम की स्थिति
Route collections|ಮಾರ್ಗ ಸಂಗ್ರಹಗಳು|मार्ग संग्रह
Floor studio|ಮಹಡಿ ವಿನ್ಯಾಸ|मंज़िल स्टूडियो
All tools|ಎಲ್ಲ ಸಾಧನಗಳು|सभी साधन
Original|ಮೂಲ|मूल
Blue / orange|ನೀಲಿ / ಕಿತ್ತಳೆ|नीला / नारंगी
Violet / yellow|ನೇರಳೆ / ಹಳದಿ|बैंगनी / पीला
Black / white|ಕಪ್ಪು / ಬಿಳಿ|काला / सफ़ेद
English + ಕನ್ನಡ labels|ಇಂಗ್ಲಿಷ್ + ಕನ್ನಡ ಹೆಸರುಗಳು|अंग्रेज़ी + कन्नड़ नाम
3D showcase|3D ಪ್ರದರ್ಶನ|3D प्रदर्शन
Route colours|ಮಾರ್ಗದ ಬಣ್ಣಗಳು|मार्ग के रंग
Map button size|ನಕ್ಷೆ ಗುಂಡಿಯ ಗಾತ್ರ|नक्शे के बटन का आकार
Direction text|ನಿರ್ದೇಶನದ ಅಕ್ಷರಗಳು|निर्देशों का पाठ
Simple controls & large print|ಸರಳ ನಿಯಂತ್ರಣ ಮತ್ತು ದೊಡ್ಡ ಅಕ್ಷರ|सरल नियंत्रण और बड़े अक्षर
Left-handed controls|ಎಡಗೈ ನಿಯಂತ್ರಣ|बाएँ हाथ के नियंत्रण
Hide phone tab bar|ಫೋನ್ ಟ್ಯಾಬ್ ಪಟ್ಟಿ ಮರೆಮಾಡಿ|फ़ोन टैब पट्टी छिपाएँ
Keep map facing north|ನಕ್ಷೆಯ ಉತ್ತರ ಮೇಲಿರಲಿ|नक्शे में उत्तर ऊपर रखें
Done|ಆಯಿತು|हो गया
Check offline files|ಆಫ್‌ಲೈನ್ ಕಡತಗಳನ್ನು ಪರಿಶೀಲಿಸಿ|ऑफ़लाइन फ़ाइलें जाँचें
Use 2D|2D ಬಳಸಿ|2D चुनें
Run diagnostics|ಪರೀಕ್ಷೆ ನಡೆಸಿ|जाँच चलाएँ
Renderer|ಚಿತ್ರಣ ವಿಧಾನ|रेंडरर
Frame rate|ಚೌಕಟ್ಟು ದರ|फ़्रेम दर
Connection|ಸಂಪರ್ಕ|कनेक्शन
Online|ಆನ್‌ಲೈನ್|ऑनलाइन
Offline|ಆಫ್‌ಲೈನ್|ऑफ़लाइन
Page load|ಪುಟ ತೆರೆಯುವ ಸಮಯ|पेज लोड समय
Destinations|ಗಮ್ಯಸ್ಥಾನಗಳು|गंतव्य
Active|ಸಕ್ರಿಯ|सक्रिय
Off|ನಿಷ್ಕ್ರಿಯ|बंद
Using the 2D map|2D ನಕ್ಷೆ ಬಳಕೆಯಲ್ಲಿದೆ|2D नक्शा चालू है
Portable copy · all 23 campus photos and maps are embedded.|ಒಂದೇ ಕಡತದಲ್ಲಿ 23 ಚಿತ್ರಗಳು ಮತ್ತು ನಕ್ಷೆಗಳಿವೆ.|इस फ़ाइल में सभी 23 तस्वीरें और नक्शे हैं।
Portable edition|ಸ್ವತಂತ್ರ ಆವೃತ್ತಿ|पोर्टेबल संस्करण
Offline storage unavailable.|ಆಫ್‌ಲೈನ್ ಸಂಗ್ರಹ ಲಭ್ಯವಿಲ್ಲ.|ऑफ़लाइन भंडारण उपलब्ध नहीं है।
Storage unavailable in this browser.|ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸಂಗ್ರಹ ಲಭ್ಯವಿಲ್ಲ.|इस ब्राउज़र में भंडारण उपलब्ध नहीं है।
available offline|ಆಫ್‌ಲೈನ್ ಲಭ್ಯ|ऑफ़लाइन उपलब्ध
keep the page open|ಪುಟ ತೆರೆದಿಡಿ|पेज खुला रखें
Campus files saved|ಆವರಣದ ಕಡತಗಳು ಉಳಿದಿವೆ|परिसर की फ़ाइलें सहेजी गईं
Saving campus files|ಕಡತಗಳನ್ನು ಉಳಿಸಲಾಗುತ್ತಿದೆ|फ़ाइलें सहेजी जा रही हैं
Campus shortcuts|ಆವರಣದ ಶೀಘ್ರ ಆಯ್ಕೆಗಳು|परिसर शॉर्टकट
Search|ಹುಡುಕಿ|खोजें
Trip|ಪ್ರಯಾಣ|यात्रा
Trip ↗|ಪ್ರಯಾಣ ↗|यात्रा ↗
Rendering interrupted. Recovered in 2D.|ಚಿತ್ರಣ ನಿಂತಿತು. 2D ಮರುಸ್ಥಾಪಿಸಲಾಗಿದೆ.|रेंडरिंग रुकी। 2D चालू किया गया।
Engineering entrance|ಎಂಜಿನಿಯರಿಂಗ್ ಪ್ರವೇಶ|इंजीनियरिंग प्रवेश
Campus highlights|ಆವರಣದ ನೋಟ|परिसर की झलक
3D campus flyover|ಆವರಣದ 3D ವೈಮಾನಿಕ ನೋಟ|परिसर का 3D हवाई दृश्य
Pause slideshow|ಚಿತ್ರ ಪ್ರದರ್ಶನ ನಿಲ್ಲಿಸಿ|स्लाइड शो रोकें
Play slideshow|ಚಿತ್ರ ಪ್ರದರ್ಶನ ಆರಂಭಿಸಿ|स्लाइड शो चलाएँ
Campus photograph|ಆವರಣದ ಚಿತ್ರ|परिसर की तस्वीर
Engineering ↗|ಎಂಜಿನಿಯರಿಂಗ್ ↗|इंजीनियरिंग ↗
Directory|ಸ್ಥಳಗಳ ಪಟ್ಟಿ|निर्देशिका
Campus at a glance|ಆವರಣದ ಸಂಕ್ಷಿಪ್ತ ನೋಟ|एक नज़र में परिसर
First visit?|ಮೊದಲ ಭೇಟಿಯೇ?|पहली बार आए हैं?
Campus guide|ಆವರಣ ಮಾರ್ಗದರ್ಶಿ|परिसर मार्गदर्शिका
Good morning|ಶುಭೋದಯ|सुप्रभात
Good afternoon|ಶುಭ ಮಧ್ಯಾಹ್ನ|नमस्कार
Good evening|ಶುಭ ಸಂಜೆ|शुभ संध्या
TUMAKURU  /  CAMPUS ATLAS|ತುಮಕೂರು / ಆವರಣ ನಕ್ಷೆ|तुमकुरु / परिसर मानचित्र
Light theme|ತಿಳಿ ವಿನ್ಯಾಸ|हल्की थीम
Dark theme|ಗಾಢ ವಿನ್ಯಾಸ|गहरी थीम
Search campus & tools|ಸ್ಥಳ ಮತ್ತು ಸಾಧನ ಹುಡುಕಿ|परिसर और साधन खोजें
Dashboard language|ಮುಖಪುಟ ಭಾಷೆ|मुखपृष्ठ की भाषा
Toggle dashboard theme|ಮುಖಪುಟ ವಿನ್ಯಾಸ ಬದಲಿಸಿ|मुखपृष्ठ की थीम बदलें
Customise dashboard|ಮುಖಪುಟ ಹೊಂದಿಸಿ|मुखपृष्ठ बदलें
Previous photo|ಹಿಂದಿನ ಚಿತ್ರ|पिछली तस्वीर
Next photo|ಮುಂದಿನ ಚಿತ್ರ|अगली तस्वीर
Campus photographs|ಆವರಣದ ಚಿತ್ರಗಳು|परिसर की तस्वीरें
Full screen|ಪೂರ್ಣ ಪರದೆ|पूरी स्क्रीन
Your dashboard|ನಿಮ್ಮ ಮುಖಪುಟ|आपका मुखपृष्ठ
First card|ಮೊದಲ ಕಾರ್ಡ್|पहला कार्ड
Save dashboard|ಮುಖಪುಟ ಉಳಿಸಿ|मुखपृष्ठ सहेजें
Your first visit|ನಿಮ್ಮ ಮೊದಲ ಭೇಟಿ|आपकी पहली यात्रा
Choose your starting point|ಆರಂಭದ ಸ್ಥಳ ಆಯ್ಕೆಮಾಡಿ|प्रस्थान स्थान चुनें
Allow location outdoors or choose Engineering Entrance or Medical Entrance in From.|ಹೊರಗೆ ಸ್ಥಳ ಅನುಮತಿಸಿ ಅಥವಾ ಆರಂಭಕ್ಕೆ ಎಂಜಿನಿಯರಿಂಗ್ ಅಥವಾ ವೈದ್ಯಕೀಯ ಪ್ರವೇಶ ಆಯ್ಕೆಮಾಡಿ.|बाहर स्थान की अनुमति दें या शुरुआत के लिए इंजीनियरिंग या मेडिकल प्रवेश चुनें।
Pick a destination|ಗಮ್ಯಸ್ಥಾನ ಆಯ್ಕೆಮಾಡಿ|गंतव्य चुनें
Search by name, use the directory or tap a building. Approaches are estimated.|ಹೆಸರಿನಿಂದ ಹುಡುಕಿ, ಪಟ್ಟಿ ಬಳಸಿ ಅಥವಾ ಕಟ್ಟಡ ಮುಟ್ಟಿ. ಪ್ರವೇಶ ದಾರಿಗಳು ಅಂದಾಜು.|नाम खोजें, निर्देशिका देखें या इमारत छुएँ। प्रवेश मार्ग अनुमानित हैं।
Preview your trip|ಪ್ರಯಾಣದ ಮುನ್ನೋಟ|यात्रा की झलक
Compare the routes, step through turns and check access before you leave.|ಹೊರಡುವ ಮುನ್ನ ಮಾರ್ಗ, ತಿರುವು ಮತ್ತು ಪ್ರವೇಶ ಪರಿಶೀಲಿಸಿ.|निकलने से पहले रास्तों की तुलना करें, मोड़ और पहुँच जाँचें।
Step|ಹಂತ|चरण
Explore campus|ಆವರಣ ಅನ್ವೇಷಿಸಿ|परिसर देखें
Explore the campus in photos, browse the building directory, save journeys in collections and rehearse turns. The GPS assistant can check permissions before you travel.|ಚಿತ್ರ ಮತ್ತು ಕಟ್ಟಡ ಪಟ್ಟಿ ನೋಡಿ, ಮಾರ್ಗ ಉಳಿಸಿ ಮತ್ತು ತಿರುವು ಅಭ್ಯಾಸ ಮಾಡಿ. ಹೊರಡುವ ಮುನ್ನ ಜಿಪಿಎಸ್ ಸಹಾಯಕದಲ್ಲಿ ಅನುಮತಿ ಪರಿಶೀಲಿಸಿ.|तस्वीरें और इमारतों की सूची देखें, यात्राएँ सहेजें और मोड़ों का अभ्यास करें। जीपीएस सहायक में अनुमतियाँ जाँचें।
Search the campus|ಆವರಣದಲ್ಲಿ ಹುಡುಕಿ|परिसर में खोजें
Photo gallery|ಚಿತ್ರ ಸಂಗ್ರಹ|तस्वीरें
Take a tour|ಸುತ್ತಾಡಿ|भ्रमण करें
Buildings|ಕಟ್ಟಡಗಳು|इमारतें
Gates|ಪ್ರವೇಶದ್ವಾರಗಳು|प्रवेश द्वार
Full directory|ಪೂರ್ಣ ಪಟ್ಟಿ|पूरी निर्देशिका
No saved places yet|ಉಳಿಸಿದ ಸ್ಥಳಗಳಿಲ್ಲ|कोई स्थान सहेजा नहीं गया
Engineering · SIET|ಎಂಜಿನಿಯರಿಂಗ್ · SIET|इंजीनियरिंग · SIET
Gate to Engineering|ದ್ವಾರದಿಂದ ಎಂಜಿನಿಯರಿಂಗ್‌ಗೆ|द्वार से इंजीनियरिंग तक
Library directions end at the Engineering building. The room is unverified.|ಗ್ರಂಥಾಲಯದ ಮಾರ್ಗ ಎಂಜಿನಿಯರಿಂಗ್ ಕಟ್ಟಡದಲ್ಲಿ ಕೊನೆಗೊಳ್ಳುತ್ತದೆ. ಕೊಠಡಿ ದೃಢಪಟ್ಟಿಲ್ಲ.|पुस्तकालय का मार्ग इंजीनियरिंग भवन तक है। कमरे की पुष्टि नहीं हुई है।
Search campus|ಆವರಣದಲ್ಲಿ ಹುಡುಕಿ|परिसर खोजें
Search campus and tools|ಆವರಣ ಮತ್ತು ಸಾಧನ ಹುಡುಕಿ|परिसर और साधन खोजें
Places, tools or websites|ಸ್ಥಳ, ಸಾಧನ ಅಥವಾ ಜಾಲತಾಣ|स्थान, साधन या वेबसाइट
Institution|ಸಂಸ್ಥೆ|संस्थान
Map|ನಕ್ಷೆ|नक्शा
Websites|ಜಾಲತಾಣಗಳು|वेबसाइटें
Official websites|ಅಧಿಕೃತ ಜಾಲತಾಣಗಳು|आधिकारिक वेबसाइटें
Search within an institution · opens Google|ಸಂಸ್ಥೆಯೊಳಗೆ ಹುಡುಕಿ · Google ತೆರೆಯುತ್ತದೆ|संस्थान में खोजें · Google खुलेगा
Select a group to see its places.|ಸ್ಥಳಗಳನ್ನು ನೋಡಲು ಗುಂಪು ಆಯ್ಕೆಮಾಡಿ.|स्थान देखने के लिए समूह चुनें।
No matches. Try a short name.|ಫಲಿತಾಂಶವಿಲ್ಲ. ಚಿಕ್ಕ ಹೆಸರು ಪ್ರಯತ್ನಿಸಿ.|कोई मेल नहीं। छोटा नाम आज़माएँ।
Choose named endpoints to plan a return.|ಹಿಂತಿರುಗಲು ಹೆಸರಿರುವ ಸ್ಥಳಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.|वापसी के लिए नाम वाले स्थान चुनें।
Named routes are recalculated when reopened. Live coordinates are never saved here.|ಉಳಿಸಿದ ಮಾರ್ಗ ತೆರೆದಾಗ ಮರುಲೆಕ್ಕವಾಗುತ್ತದೆ. ನೇರ ಸ್ಥಳ ಉಳಿಯುವುದಿಲ್ಲ.|सहेजे मार्ग खोलने पर फिर बनते हैं। लाइव स्थान यहाँ सहेजा नहीं जाता।
Plan a trip|ಪ್ರಯಾಣ ಯೋಜಿಸಿ|यात्रा बनाएँ
Choose two places to preview a trip.|ಮುನ್ನೋಟಕ್ಕೆ ಎರಡು ಸ್ಥಳ ಆಯ್ಕೆಮಾಡಿ.|झलक के लिए दो स्थान चुनें।
Preview walk|ನಡಿಗೆ ಮುನ್ನೋಟ|पैदल मार्ग देखें
Collections|ಸಂಗ್ರಹಗಳು|संग्रह
Choose a different destination.|ಬೇರೆ ಗಮ್ಯಸ್ಥಾನ ಆಯ್ಕೆಮಾಡಿ.|दूसरा गंतव्य चुनें।
Illustrative preview · amber dots mark junctions. Approaches are estimated.|ಮಾದರಿ ಮುನ್ನೋಟ · ಹಳದಿ ಚುಕ್ಕೆಗಳು ಕೂಡು ದಾರಿಗಳು. ಪ್ರವೇಶ ದಾರಿಗಳು ಅಂದಾಜು.|उदाहरण · पीले बिंदु चौराहे हैं। प्रवेश मार्ग अनुमानित हैं।
Export GIF|GIF ರಫ್ತುಮಾಡಿ|GIF निर्यात करें
Switch route ↔|ಮಾರ್ಗ ಬದಲಿಸಿ ↔|मार्ग बदलें ↔
Route and intersections|ಮಾರ್ಗ ಮತ್ತು ಕೂಡು ದಾರಿಗಳು|मार्ग और चौराहे
Next junction|ಮುಂದಿನ ಕೂಡು ದಾರಿ|अगला चौराहा
Turn by turn|ಪ್ರತಿ ತಿರುವು|हर मोड़
Approach|ಸಂಪರ್ಕ ದಾರಿ|पहुँच मार्ग
Along this route|ಈ ಮಾರ್ಗದಲ್ಲಿ|इस रास्ते पर
Destination approaches|ಗಮ್ಯಸ್ಥಾನದ ಪ್ರವೇಶ ದಾರಿಗಳು|गंतव्य के प्रवेश मार्ग
Collection|ಸಂಗ್ರಹ|संग्रह
Save trip|ಪ್ರಯಾಣ ಉಳಿಸಿ|यात्रा सहेजें
Return journey|ಹಿಂತಿರುಗುವ ಪ್ರಯಾಣ|वापसी यात्रा
Use named endpoints to save a trip or reverse it.|ಪ್ರಯಾಣ ಉಳಿಸಲು ಅಥವಾ ಹಿಂತಿರುಗಿಸಲು ಹೆಸರಿರುವ ಸ್ಥಳ ಬಳಸಿ.|यात्रा सहेजने या उलटने के लिए नाम वाले स्थान चुनें।
Compare modes|ಪ್ರಯಾಣ ವಿಧಾನ ಹೋಲಿಸಿ|यात्रा के साधनों की तुलना
Single mapped stop|ಒಂದು ನಿಲ್ದಾಣ|एक चिह्नित पड़ाव
Unavailable|ಲಭ್ಯವಿಲ್ಲ|अनुपलब्ध
Distance from path|ದಾರಿಯಿಂದ ದೂರ|पथ से दूरी
No active position|ಸದ್ಯದ ಸ್ಥಳ ಲಭ್ಯವಿಲ್ಲ|वर्तमान स्थान नहीं मिला
Campus trips|ಆವರಣದ ಪ್ರಯಾಣಗಳು|परिसर यात्राएँ
Starting place|ಆರಂಭದ ಸ್ಥಳ|शुरुआती स्थान
Walking limit|ನಡಿಗೆಯ ಮಿತಿ|पैदल दूरी की सीमा
No destinations within this distance.|ಈ ದೂರದಲ್ಲಿ ಗಮ್ಯಸ್ಥಾನವಿಲ್ಲ.|इस दूरी में कोई गंतव्य नहीं।
Strong|ಉತ್ತಮ|मज़बूत
Fair|ಸಾಧಾರಣ|सामान्य
Weak|ದುರ್ಬಲ|कमज़ोर
Location enabled. Tap GPS to start.|ಸ್ಥಳ ಸಕ್ರಿಯವಾಗಿದೆ. ಆರಂಭಿಸಲು GPS ಮುಟ್ಟಿ.|स्थान चालू है। शुरू करने के लिए GPS दबाएँ।
Outside campus. Use a gate as your start.|ಆವರಣದ ಹೊರಗೆ. ದ್ವಾರದಿಂದ ಆರಂಭಿಸಿ.|परिसर से बाहर हैं। द्वार से शुरू करें।
Move to an outdoor path, or set a manual start.|ಹೊರಗಿನ ದಾರಿಗೆ ಬನ್ನಿ ಅಥವಾ ಆರಂಭದ ಸ್ಥಳ ಆಯ್ಕೆಮಾಡಿ.|बाहर रास्ते पर जाएँ या शुरुआत स्वयं चुनें।
Move into an open area away from walls.|ಗೋಡೆಗಳಿಂದ ದೂರ ಬಯಲಿಗೆ ಬನ್ನಿ.|दीवारों से दूर खुले में जाएँ।
Waiting for a more recent fix.|ಹೊಸ ಸ್ಥಳ ಮಾಹಿತಿಗೆ ಕಾಯಲಾಗುತ್ತಿದೆ.|नए स्थान की प्रतीक्षा है।
Allow Location in browser site settings, then retry.|ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳ ಅನುಮತಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.|ब्राउज़र में साइट को स्थान की अनुमति देकर फिर प्रयास करें।
Open the campus site directly outside an embedded frame.|ಆವರಣದ ತಾಣವನ್ನು ನೇರವಾಗಿ ತೆರೆಯಿರಿ.|परिसर की साइट सीधे खोलें।
Open the HTTPS website.|HTTPS ತಾಣ ತೆರೆಯಿರಿ.|HTTPS वेबसाइट खोलें।
Check device location and retry outdoors.|ಸ್ಥಳ ಪರಿಶೀಲಿಸಿ ಹೊರಗೆ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.|डिवाइस का स्थान जाँचें और बाहर फिर प्रयास करें।
Turn on device location and check battery-saving settings.|ಸ್ಥಳ ಸಕ್ರಿಯಗೊಳಿಸಿ ಬ್ಯಾಟರಿ ಉಳಿತಾಯ ಪರಿಶೀಲಿಸಿ.|स्थान चालू करें और बैटरी बचत सेटिंग जाँचें।
Step outside near a path. Choose Allow when prompted.|ಹೊರಗೆ ದಾರಿಯ ಬಳಿ ಬನ್ನಿ. ಕೇಳಿದಾಗ ಅನುಮತಿಸಿ.|बाहर रास्ते के पास जाएँ। पूछे जाने पर अनुमति दें।
Adjust start / test GPS|ಆರಂಭ ಹೊಂದಿಸಿ / GPS ಪರೀಕ್ಷಿಸಿ|शुरुआत बदलें / GPS जाँचें
Last 50 readings · accuracy in metres|ಕಳೆದ 50 ಅಳತೆಗಳು · ನಿಖರತೆ ಮೀಟರ್‌ಗಳಲ್ಲಿ|पिछली 50 रीडिंग · सटीकता मीटर में
Orange · raw uncertainty / blue · filtered GPS / green · nearest mapped path. Readings stay in memory.|ಕಿತ್ತಳೆ · ಅನಿಶ್ಚಿತತೆ / ನೀಲಿ · ಶೋಧಿಸಿದ GPS / ಹಸಿರು · ಹತ್ತಿರದ ದಾರಿ. ಅಳತೆಗಳು ತಾತ್ಕಾಲಿಕ.|नारंगी · अनिश्चितता / नीला · फ़िल्टर किया GPS / हरा · निकटतम पथ। रीडिंग अस्थायी हैं।
Check site settings|ತಾಣದ ಸೆಟ್ಟಿಂಗ್ ಪರಿಶೀಲಿಸಿ|साइट सेटिंग जाँचें
HTTPS required|HTTPS ಅಗತ್ಯ|HTTPS आवश्यक है
Tracking enabled|ಸ್ಥಳ ಅನುಸರಣೆ ಸಕ್ರಿಯ|ट्रैकिंग चालू
Ready to check|ಪರೀಕ್ಷೆಗೆ ಸಿದ್ಧ|जाँच के लिए तैयार
No on-campus fixes yet.|ಆವರಣದಲ್ಲಿ ಸ್ಥಳ ಇನ್ನೂ ಸಿಕ್ಕಿಲ್ಲ.|परिसर में स्थान अभी नहीं मिला।
GPS playground|GPS ಅಭ್ಯಾಸ|GPS अभ्यास
Simulation only. Drag the blue marker to a path. Only “Use manual start” changes your trip.|ಅಭ್ಯಾಸ ಮಾತ್ರ. ನೀಲಿ ಗುರುತನ್ನು ದಾರಿಗೆ ಎಳೆಯಿರಿ. ಕೈಯಿಂದ ಆರಂಭ ಆಯ್ಕೆ ಮಾಡಿದಾಗ ಮಾತ್ರ ಪ್ರಯಾಣ ಬದಲಾಗುತ್ತದೆ.|केवल अभ्यास। नीला चिह्न पथ पर खींचें। स्वयं शुरुआत चुनने पर ही यात्रा बदलेगी।
Simulated accuracy|ಮಾದರಿ ನಿಖರತೆ|अनुमानित सटीकता
Play sample|ಮಾದರಿ ಚಲಾಯಿಸಿ|नमूना चलाएँ
Use manual start|ಕೈಯಿಂದ ಆರಂಭ ಆಯ್ಕೆಮಾಡಿ|स्वयं शुरुआत चुनें
No open paths|ತೆರೆದ ದಾರಿಗಳಿಲ್ಲ|खुले रास्ते नहीं
Manual start set on a walking path|ನಡಿಗೆ ದಾರಿಯಲ್ಲಿ ಆರಂಭ ಆಯ್ಕೆಯಾಗಿದೆ|शुरुआत पैदल पथ पर रखी गई
Choose an open path within 20 m, clear of walls.|ಗೋಡೆಯಿಂದ ದೂರ 20 ಮೀ ಒಳಗೆ ದಾರಿ ಆಯ್ಕೆಮಾಡಿ.|दीवार से दूर 20 मीटर के भीतर खुला पथ चुनें।
granted|ಅನುಮತಿ ಇದೆ|अनुमति है
prompt|ಅನುಮತಿ ಕೇಳಬೇಕು|अनुमति माँगें
denied|ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ|अनुमति नहीं मिली
no mapped path|ಗುರುತಿಸಿದ ದಾರಿ ಇಲ್ಲ|कोई चिह्नित पथ नहीं
Reduced motion is on. Showing a still view.|ಚಲನೆ ಕಡಿಮೆ ಮಾಡಲಾಗಿದೆ. ಸ್ಥಿರ ದೃಶ್ಯ.|गति कम है। स्थिर दृश्य दिख रहा है।
Photo & model|ಚಿತ್ರ ಮತ್ತು ಮಾದರಿ|तस्वीर और मॉडल
Camera controls|ಕ್ಯಾಮೆರಾ ನಿಯಂತ್ರಣ|कैमरा नियंत्रण
Choose a place or tap the scale model|ಸ್ಥಳ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಮಾದರಿ ಮುಟ್ಟಿ|स्थान चुनें या मॉडल छुएँ
Scene settings|ದೃಶ್ಯ ಹೊಂದಾಣಿಕೆ|दृश्य सेटिंग
Adaptive|ಸ್ವಯಂ ಹೊಂದಾಣಿಕೆ|अनुकूल
Power saver|ವಿದ್ಯುತ್ ಉಳಿತಾಯ|ऊर्जा बचत
Balanced|ಸಮತೋಲನ|संतुलित
High|ಹೆಚ್ಚು|उच्च
Render quality|ಚಿತ್ರಣ ಗುಣಮಟ್ಟ|चित्रण गुणवत्ता
Info pins|ಮಾಹಿತಿ ಗುರುತು|जानकारी चिह्न
Show distances|ದೂರ ತೋರಿಸಿ|दूरी दिखाएँ
Campus outline|ಆವರಣದ ಗಡಿ|परिसर सीमा
Selection glow|ಆಯ್ಕೆಯ ಹೊಳಪು|चयन की चमक
Fade buildings on routes|ಮಾರ್ಗದ ಕಟ್ಟಡ ಮಸುಕಾಗಿಸಿ|मार्ग की इमारतें हल्की करें
Elevate route|ಮಾರ್ಗ ಮೇಲಕ್ಕೆತ್ತಿ|मार्ग ऊपर करें
Moving barriers|ಚಲಿಸುವ ತಡೆಗಳು|चलते अवरोध
Crossing pedestrians|ರಸ್ತೆ ದಾಟುವವರು|सड़क पार करते लोग
Water spray|ನೀರಿನ ತುಂತುರು|पानी की फुहार
Drifting clouds|ಚಲಿಸುವ ಮೋಡಗಳು|चलते बादल
Distances are straight lines from GPS or the first gate. Animation respects reduced motion and power saving.|ದೂರವು GPS ಅಥವಾ ಮೊದಲ ದ್ವಾರದಿಂದ ನೇರ ಅಳತೆ. ಚಲನೆ ಮತ್ತು ವಿದ್ಯುತ್ ಉಳಿತಾಯದ ಆಯ್ಕೆ ಅನ್ವಯಿಸುತ್ತದೆ.|दूरी GPS या पहले द्वार से सीधी है। गति और ऊर्जा बचत सेटिंग लागू हैं।
Fly over|ಮೇಲಿನಿಂದ ನೋಡಿ|ऊपर से देखें
Auto showcase|ಸ್ವಯಂ ಪ್ರದರ್ಶನ|स्वचालित प्रदर्शन
Scale model|ಪ್ರಮಾಣ ಮಾದರಿ|पैमाने का मॉडल
Courtyard|ಅಂಗಳ|आँगन
Top|ಮೇಲ್ಭಾಗ|ऊपर
Low angle|ಕೆಳ ಕೋನ|निचला कोण
Orbit 360°|360° ಸುತ್ತಿ|360° घूमें
Photo vs model|ಚಿತ್ರ ಮತ್ತು ಮಾದರಿ ಹೋಲಿಕೆ|तस्वीर और मॉडल की तुलना
Draft|ಕರಡು|मसौदा
Door|ಬಾಗಿಲು|दरवाज़ा
Unreachable from entrances|ಪ್ರವೇಶದಿಂದ ತಲುಪಲಾಗದು|प्रवेश से पहुँच नहीं
Blocked links|ಮುಚ್ಚಿದ ಸಂಪರ್ಕಗಳು|बंद संपर्क
Room overlaps (bounding boxes)|ಕೊಠಡಿ ಗಡಿ ಅತಿಕ್ರಮಣ|कमरों की सीमाओं का टकराव
Rooms without a linked door|ಬಾಗಿಲ ಸಂಪರ್ಕವಿಲ್ಲದ ಕೊಠಡಿಗಳು|बिना जुड़े दरवाज़े के कमरे
Floor workshop|ಮಹಡಿ ಕಾರ್ಯಾಗಾರ|मंज़िल कार्यशाला
Local draft only. Templates are fictional and must be replaced with a surveyed plan before use.|ಸ್ಥಳೀಯ ಕರಡು ಮಾತ್ರ. ಕಲ್ಪಿತ ಮಾದರಿಯ ಬದಲು ಬಳಸುವ ಮುನ್ನ ಅಳತೆ ಮಾಡಿದ ನಕ್ಷೆ ಹಾಕಿ.|स्थानीय मसौदा। नमूने काल्पनिक हैं। उपयोग से पहले सर्वेक्षण वाला नक्शा लगाएँ।
Single row · 3 rooms|ಒಂದು ಸಾಲು · 3 ಕೊಠಡಿಗಳು|एक पंक्ति · 3 कमरे
Double row · 6 rooms|ಎರಡು ಸಾಲು · 6 ಕೊಠಡಿಗಳು|दो पंक्तियाँ · 6 कमरे
Drag stairs onto plan or tap to add|ಮೆಟ್ಟಿಲು ಎಳೆಯಿರಿ ಅಥವಾ ಸೇರಿಸಲು ಮುಟ್ಟಿ|सीढ़ियाँ खींचें या जोड़ने के लिए छुएँ
Align room rows|ಕೊಠಡಿ ಸಾಲು ಸರಿಹೊಂದಿಸಿ|कमरों की पंक्तियाँ मिलाएँ
Graph & dimensions|ಜಾಲ ಮತ್ತು ಅಳತೆ|ग्राफ़ और माप
Point A|ಬಿಂದು A|बिंदु A
Point B|ಬಿಂದು B|बिंदु B
Width|ಅಗಲ|चौड़ाई
Height|ಎತ್ತರ|ऊँचाई
Resize room|ಕೊಠಡಿ ಗಾತ್ರ ಬದಲಿಸಿ|कमरे का आकार बदलें
Connect|ಸಂಪರ್ಕಿಸಿ|जोड़ें
Disconnect|ಸಂಪರ್ಕ ಕಡಿತಗೊಳಿಸಿ|हटाएँ
Validation · schematic checks|ಪರಿಶೀಲನೆ · ನಕ್ಷೆ ಪರೀಕ್ಷೆ|सत्यापन · नक्शे की जाँच
Version history|ಆವೃತ್ತಿಗಳ ಇತಿಹಾಸ|संस्करण इतिहास
Guest session · use Export to keep drafts.|ಅತಿಥಿ ಬಳಕೆ · ಕರಡು ಉಳಿಸಲು ರಫ್ತುಮಾಡಿ.|अतिथि सत्र · मसौदा रखने के लिए निर्यात करें।
Save snapshot|ಪ್ರತಿ ಉಳಿಸಿ|प्रति सहेजें
Restore this snapshot over your current draft?|ಈ ಪ್ರತಿಯಿಂದ ಈಗಿನ ಕರಡು ಬದಲಿಸಬೇಕೇ?|मौजूदा मसौदे को इस प्रति से बदलें?
Snapshot unavailable. Export your plan.|ಪ್ರತಿ ಲಭ್ಯವಿಲ್ಲ. ನಕ್ಷೆ ರಫ್ತುಮಾಡಿ.|प्रति उपलब्ध नहीं। नक्शा निर्यात करें।
Select an empty level from −5 to 60.|−5 ರಿಂದ 60 ರೊಳಗೆ ಖಾಲಿ ಮಹಡಿ ಆಯ್ಕೆಮಾಡಿ.|−5 से 60 तक खाली मंज़िल चुनें।
Use 4–300 pixels.|4–300 ಪಿಕ್ಸೆಲ್ ಬಳಸಿ.|4–300 पिक्सेल चुनें।
Choose two distinct, unconnected, accessible points.|ಸಂಪರ್ಕವಿಲ್ಲದ ಎರಡು ಪ್ರತ್ಯೇಕ ತಲುಪಬಹುದಾದ ಬಿಂದು ಆಯ್ಕೆಮಾಡಿ.|दो अलग, बिना जुड़े, सुलभ बिंदु चुनें।
`;
  function dynamic16(s, lang) {
    const kn = lang === "kn";
    return s.replace(/(\d+) levels/g, kn ? "$1 ಮಹಡಿಗಳು" : "$1 मंज़िलें").replace(/(\d+) points$/g, kn ? "$1 ಬಿಂದುಗಳು" : "$1 बिंदु").replace(/(\d+) links/g, kn ? "$1 ಸಂಪರ್ಕಗಳು" : "$1 संपर्क").replace(/(\d+) of (\d+) core files cached/g, kn ? "$2ರಲ್ಲಿ $1 ಕಡತ ಉಳಿದಿವೆ" : "$2 में से $1 फ़ाइलें सुरक्षित").replace(/(\d+:\d+) left/g, kn ? "$1 ಉಳಿದಿದೆ" : "$1 शेष").replace(/(\d+) m from nearest path/g, kn ? "ದಾರಿಯಿಂದ $1 ಮೀ" : "निकटतम पथ से $1 मी").replace(/(\d+) m to path/g, kn ? "ದಾರಿಗೆ $1 ಮೀ" : "पथ तक $1 मी").replace(/filtering shift ([\d.]+) m/g, kn ? "ತಿದ್ದುಪಡಿ $1 ಮೀ" : "सुधार $1 मी");
  }

  // frontend/i18n/translate.mjs
  var interfaceRows = `
More|ಇನ್ನಷ್ಟು|और
Minimise|ಕುಗ್ಗಿಸಿ|छोटा करें
Route details|ಮಾರ್ಗದ ವಿವರಗಳು|मार्ग का विवरण
Choose a starting point|ಆರಂಭದ ಸ್ಥಳ ಆರಿಸಿ|शुरुआती स्थान चुनें
Preview a route without GPS.|ಜಿಪಿಎಸ್ ಇಲ್ಲದೆ ಮಾರ್ಗ ನೋಡಿ.|जीपीएस के बिना मार्ग देखें।
GPS help|ಜಿಪಿಎಸ್ ನೆರವು|जीपीएस सहायता
Route|ಮಾರ್ಗ|मार्ग
Options|ಆಯ್ಕೆಗಳು|विकल्प
Turns|ತಿರುವುಗಳು|मोड़
Actions|ಕ್ರಿಯೆಗಳು|विकल्प
Mode|ಪ್ರಯಾಣ|साधन
View|ನೋಟ|दृश्य
Previous turns|ಹಿಂದಿನ ತಿರುವುಗಳು|पिछले मोड़
Next turns|ಮುಂದಿನ ತಿರುವುಗಳು|अगले मोड़
Confirm access on site|ಪ್ರವೇಶವನ್ನು ಸ್ಥಳದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ|प्रवेश की पुष्टि मौके पर करें
Central library · Engineering entrance only|ಕೇಂದ್ರ ಗ್ರಂಥಾಲಯ · ಎಂಜಿನಿಯರಿಂಗ್ ಕಟ್ಟಡದವರೆಗೆ ಮಾತ್ರ|केंद्रीय पुस्तकालय · इंजीनियरिंग भवन तक
The library room and floor are unverified.|ಗ್ರಂಥಾಲಯದ ಕೊಠಡಿ ಮತ್ತು ಮಹಡಿ ಪರಿಶೀಲಿಸಿಲ್ಲ.|पुस्तकालय का कमरा और मंज़िल सत्यापित नहीं हैं।
Library website|ಗ್ರಂಥಾಲಯದ ಜಾಲತಾಣ|पुस्तकालय की वेबसाइट
Browser storage blocked. Changes last until reload.|ಸಂಗ್ರಹ ನಿಷ್ಕ್ರಿಯ. ಮರುಲೋಡ್ ತನಕ ಮಾತ್ರ ಆಯ್ಕೆಗಳು ಉಳಿಯುತ್ತವೆ.|संग्रह बंद है। बदलाव दोबारा खोलने तक रहेंगे।
This copy runs locally. Connect to the full campus server to share updates with other visitors.|ಇದು ಸ್ಥಳೀಯ ಪ್ರತಿ. ಹಂಚಲು ಕ್ಯಾಂಪಸ್ ಸರ್ವರ್‌ಗೆ ಸಂಪರ್ಕಿಸಿ.|यह स्थानीय प्रति है। साझा करने के लिए परिसर सर्वर से जुड़ें।
Open the server edition to use this tool.|ಈ ಸೌಲಭ್ಯಕ್ಕೆ ಸರ್ವರ್ ಆವೃತ್ತಿ ತೆರೆಯಿರಿ.|इस सुविधा के लिए सर्वर संस्करण खोलें।
Try again later|ನಂತರ ಪ್ರಯತ್ನಿಸಿ|बाद में प्रयास करें
Guest|ಅತಿಥಿ|अतिथि
Campus server|ಕ್ಯಾಂಪಸ್ ಸರ್ವರ್|परिसर सर्वर
Standalone|ಸ್ಥಳೀಯ ಪ್ರತಿ|स्वतंत्र प्रति
Unavailable. Try again.|ಲಭ್ಯವಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.|उपलब्ध नहीं। दोबारा प्रयास करें।
Imagery unavailable · using plan|ಚಿತ್ರ ಸಿಗಲಿಲ್ಲ · ನಕ್ಷೆ ಬಳಕೆ|चित्र उपलब्ध नहीं · नक्शा दिखा रहे हैं
Visitors need access to this server.|ಭೇಟಿದಾರರಿಗೆ ಈ ಸರ್ವರ್ ಪ್ರವೇಶ ಅಗತ್ಯ.|आगंतुकों को इस सर्वर की पहुँच चाहिए।
The code works in Tools › Scan QR. The shared map link opens the estimated outdoor approach.|ಸಾಧನಗಳಲ್ಲಿ ಕ್ಯೂಆರ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ. ಕೊಂಡಿ ಹೊರಗಿನ ಅಂದಾಜು ಪ್ರವೇಶ ತೋರಿಸುತ್ತದೆ.|साधन में QR स्कैन करें। लिंक अनुमानित बाहरी प्रवेश दिखाता है।
Straight-line distance to mapped approaches|ಪ್ರವೇಶಕ್ಕೆ ನೇರ ದೂರ|प्रवेश की सीधी दूरी
Straight-line distance|ನೇರ ದೂರ|सीधी दूरी
Walking distance|ನಡಿಗೆ ದೂರ|पैदल दूरी
Voice search unavailable in this browser. Type a place instead.|ಧ್ವನಿ ಹುಡುಕಾಟ ಸಿಗಲಿಲ್ಲ. ಸ್ಥಳದ ಹೆಸರು ಬರೆಯಿರಿ.|आवाज़ से खोज उपलब्ध नहीं। स्थान टाइप करें।
Leg|ಹಂತ|चरण
Parked|ನಿಲುಗಡೆ|पार्क किया
Sunday|ಭಾನುವಾರ|रविवार
Monday|ಸೋಮವಾರ|सोमवार
Tuesday|ಮಂಗಳವಾರ|मंगलवार
Wednesday|ಬುಧವಾರ|बुधवार
Thursday|ಗುರುವಾರ|गुरुवार
Friday|ಶುಕ್ರವಾರ|शुक्रवार
Saturday|ಶನಿವಾರ|शनिवार
Next class|ಮುಂದಿನ ತರಗತಿ|अगली कक्षा
Stop location sharing first|ಮೊದಲು ಸ್ಥಳ ಹಂಚಿಕೆ ನಿಲ್ಲಿಸಿ|पहले स्थान साझा करना रोकें
Post|ಪ್ರಕಟಣೆ|पोस्ट
Hospital|ಆಸ್ಪತ್ರೆ|अस्पताल
Check issue|ಸಮಸ್ಯೆ ಪರಿಶೀಲಿಸಿ|समस्या जाँचें
GPS unavailable.|ಜಿಪಿಎಸ್ ಲಭ್ಯವಿಲ್ಲ.|GPS उपलब्ध नहीं।
Hazard|ಅಪಾಯ|खतरा
Report|ವರದಿ|रिपोर्ट
A shared location can be forwarded. Live updates require a recent campus GPS fix, this tab open and the same campus server.|ಹಂಚಿದ ಸ್ಥಳವನ್ನು ಇತರರಿಗೆ ಕಳುಹಿಸಬಹುದು. ನೇರ ಮಾಹಿತಿಗೆ ಹೊಸ ಜಿಪಿಎಸ್, ತೆರೆದ ಪುಟ ಮತ್ತು ಒಂದೇ ಸರ್ವರ್ ಬೇಕು.|स्थान आगे भेजा जा सकता है। लाइव अपडेट के लिए ताज़ा GPS, खुला टैब और वही परिसर सर्वर चाहिए।
Expires|ಅವಧಿ ಮುಗಿಯುವುದು|समाप्ति
Enable GPS and wait for a fresh campus fix.|ಜಿಪಿಎಸ್ ಸಕ್ರಿಯಗೊಳಿಸಿ ಹೊಸ ಸ್ಥಾನಕ್ಕೆ ಕಾಯಿರಿ.|GPS चालू कर नए स्थान की प्रतीक्षा करें।
Open the campus server over HTTPS.|HTTPS ಮೂಲಕ ಕ್ಯಾಂಪಸ್ ಸರ್ವರ್ ತೆರೆಯಿರಿ.|HTTPS से परिसर सर्वर खोलें।
Share your approximate campus location with anyone who has the link for up to 15 minutes?|ಕೊಂಡಿ ಹೊಂದಿರುವವರಿಗೆ 15 ನಿಮಿಷದವರೆಗೆ ಅಂದಾಜು ಸ್ಥಾನ ಹಂಚಬೇಕೇ?|लिंक वाले किसी भी व्यक्ति के साथ 15 मिनट तक अनुमानित स्थान साझा करें?
Sharing GPS · Manage|ಜಿಪಿಎಸ್ ಹಂಚಿಕೆ · ನಿರ್ವಹಿಸಿ|GPS साझा · प्रबंधित करें
Offline · sharing paused|ಆಫ್‌ಲೈನ್ · ಹಂಚಿಕೆ ಸ್ಥಗಿತ|ऑफ़लाइन · साझाकरण रुका
Camera decoding unavailable. Use your phone scanner and paste the code.|ಫೋನ್ ಸ್ಕ್ಯಾನರ್ ಬಳಸಿ ಕೋಡ್ ಅಂಟಿಸಿ.|फ़ोन स्कैनर का उपयोग कर कोड पेस्ट करें।
Camera access requires a supported secure browser.|ಕ್ಯಾಮೆರಾಗೆ ಸುರಕ್ಷಿತ ಬ್ರೌಸರ್ ಬೇಕು.|कैमरे के लिए समर्थित सुरक्षित ब्राउज़र चाहिए।
Wait for a recent GPS fix before opening the camera.|ಕ್ಯಾಮೆರಾ ತೆರೆಯುವ ಮುನ್ನ ಹೊಸ ಜಿಪಿಎಸ್ ಸ್ಥಾನಕ್ಕೆ ಕಾಯಿರಿ.|कैमरा खोलने से पहले ताज़ा GPS की प्रतीक्षा करें।
Ahead|ಮುಂದೆ|आगे
Shared location expired or waiting for a fresh position.|ಹಂಚಿದ ಸ್ಥಳದ ಅವಧಿ ಮುಗಿದಿದೆ ಅಥವಾ ಹೊಸ ಸ್ಥಾನಕ್ಕೆ ಕಾಯಲಾಗುತ್ತಿದೆ.|अवधि समाप्त या नए स्थान की प्रतीक्षा है।
Map changed · reload|ನಕ್ಷೆ ಬದಲಾಗಿದೆ · ಮರುಲೋಡ್ ಮಾಡಿ|नक्शा बदला · फिर खोलें
Unverified schematic|ಪರಿಶೀಲಿಸದ ಮಾದರಿ|असत्यापित नक्शा
Choose a populated floor with an empty level above.|ಮೇಲೆ ಖಾಲಿ ಮಹಡಿ ಇರುವ ನಕ್ಷೆ ಆರಿಸಿ.|ऐसी मंज़िल चुनें जिसके ऊपर खाली मंज़िल हो।
Disconnected groups|ಬೇರ್ಪಟ್ಟ ಗುಂಪುಗಳು|अलग समूह
Select an indoor entrance and a different destination.|ಒಳ ಪ್ರವೇಶ ಮತ್ತು ಬೇರೆ ಗಮ್ಯ ಆರಿಸಿ.|अंदर का प्रवेश और अलग गंतव्य चुनें।
Confirm the matching door. Indoor tracking is manual.|ಬಾಗಿಲು ದೃಢಪಡಿಸಿ. ಒಳಗೆ ಹಸ್ತಚಾಲಿತ ಮಾರ್ಗದರ್ಶನ.|दरवाज़ा मिलाएँ। अंदर के चरण खुद चुनें।
Use PNG, JPEG or WebP under 8 MB.|8 MB ಗಿಂತ ಕಡಿಮೆ PNG, JPEG ಅಥವಾ WebP ಬಳಸಿ.|8 MB से कम का PNG, JPEG या WebP चुनें।
Select a step to change floors.|ಮಹಡಿ ಬದಲಿಸಲು ಹಂತ ಆರಿಸಿ.|मंज़िल बदलने के लिए चरण चुनें।
Plan limit reached|ನಕ್ಷೆ ಮಿತಿ ತಲುಪಿದೆ|नक्शे की सीमा पूरी
Remove this point and its links?|ಈ ಬಿಂದು ಮತ್ತು ಕೊಂಡಿ ಅಳಿಸಬೇಕೇ?|बिंदु और उसके कनेक्शन हटाएँ?
Replace the local draft?|ಸ್ಥಳೀಯ ಕರಡು ಬದಲಿಸಬೇಕೇ?|स्थानीय ड्राफ़्ट बदलें?
No campus plan published yet.|ನಕ್ಷೆ ಇನ್ನೂ ಪ್ರಕಟವಾಗಿಲ್ಲ.|नक्शा अभी प्रकाशित नहीं है।
Publish this unverified plan to visitors?|ಪರಿಶೀಲಿಸದ ನಕ್ಷೆ ಪ್ರಕಟಿಸಬೇಕೇ?|यह असत्यापित नक्शा प्रकाशित करें?
Campus draft published|ಕರಡು ಪ್ರಕಟಿಸಲಾಗಿದೆ|ड्राफ़्ट प्रकाशित
Add points to view floors|ಮಹಡಿಗಳನ್ನು ನೋಡಲು ಬಿಂದು ಸೇರಿಸಿ|मंज़िलें देखने के लिए बिंदु जोड़ें
Enter a unique name|ವಿಶಿಷ್ಟ ಹೆಸರು ನಮೂದಿಸಿ|अलग नाम लिखें
Delete folder?|ಕಡತ ಅಳಿಸಬೇಕೇ?|फ़ोल्डर हटाएँ?
Clear local activity and learned pace?|ಚಟುವಟಿಕೆ ಮತ್ತು ಕಲಿತ ವೇಗ ಅಳಿಸಬೇಕೇ?|गतिविधि और सीखी चाल मिटाएँ?
Time to leave|ಹೊರಡುವ ಸಮಯ|निकलने का समय
Invalid backup|ತಪ್ಪಾದ ನಕಲು|अमान्य बैकअप
Restore preferences and reload?|ಆಯ್ಕೆಗಳನ್ನು ಮರುಸ್ಥಾಪಿಸಿ ಪುಟ ತೆರೆಯಬೇಕೇ?|सेटिंग वापस लाकर फिर खोलें?
Installation requested|ಸ್ಥಾಪನೆ ಕೇಳಲಾಗಿದೆ|इंस्टॉल अनुरोध भेजा
Installation cancelled|ಸ್ಥಾಪನೆ ರದ್ದಾಗಿದೆ|इंस्टॉल रद्द
Update ready|ನವೀಕರಣ ಸಿದ್ಧ|अपडेट तैयार
Reload and end the current trip?|ಪ್ರಯಾಣ ಮುಗಿಸಿ ಮರುಲೋಡ್ ಮಾಡುವುದೇ?|यात्रा समाप्त कर फिर खोलें?
Reload map|ನಕ್ಷೆ ಮರುಲೋಡ್ ಮಾಡಿ|नक्शा फिर खोलें
3D requires WebGL|3D ಗೆ WebGL ಅಗತ್ಯ|3D के लिए WebGL चाहिए
Map pin|ನಕ್ಷೆ ಗುರುತು|मानचित्र पिन
pin|ಗುರುತು|पिन
Snapped to a mapped walking path.|ನಡಿಗೆ ದಾರಿಗೆ ಹೊಂದಿಸಲಾಗಿದೆ.|पैदल मार्ग से जोड़ा गया।
Tools|ಸಾಧನ|साधन
Campus tools|ಪರಿಸರ ಸಾಧನಗಳು|परिसर साधन
Route QR|ಮಾರ್ಗ ಕ್ಯೂಆರ್|मार्ग QR
Destination QR|ಗಮ್ಯ ಕ್ಯೂಆರ್|गंतव्य QR
Indoor draft|ಒಳಾಂಗಣ ಕರಡು|अंदर का ड्राफ़्ट
Search places|ಸ್ಥಳ ಹುಡುಕಿ|स्थान खोजें
Campus route diagram|ಪರಿಸರ ಮಾರ್ಗ ನಕ್ಷೆ|परिसर मार्ग नक्शा
Destinations reached|ತಲುಪಿದ ಸ್ಥಳಗಳು|पहुँचे हुए स्थान
Estimated from GPS during active walking trips only.|ನಡಿಗೆ ಮಾರ್ಗದರ್ಶನದ ಜಿಪಿಎಸ್ ಆಧಾರಿತ ಅಂದಾಜು.|सिर्फ़ पैदल मार्गदर्शन के GPS से अनुमान।
Choose your building and exit|ಕಟ್ಟಡ ಮತ್ತು ನಿರ್ಗಮನ ಆರಿಸಿ|अपना भवन और निकास चुनें
Preview from an exit|ನಿರ್ಗಮನದಿಂದ ಮಾರ್ಗ ನೋಟ|निकास से मार्ग देखें
Locations|ಸ್ಥಳಗಳು|स्थान
places|ಸ್ಥಳಗಳು|स्थान
road closures|ಮುಚ್ಚಿದ ರಸ್ತೆಗಳು|बंद सड़कें
points. No indoor GPS. Check corridors before use.|ಬಿಂದುಗಳು. ಒಳಾಂಗಣ ಜಿಪಿಎಸ್ ಇಲ್ಲ. ಹಜಾರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.|बिंदु। अंदर GPS नहीं है। गलियारे जाँचें।
Open the campus map over HTTPS or localhost on this device. A plain HTTP link to another computer cannot request location.|ಈ ಸಾಧನದಲ್ಲಿ HTTPS ಅಥವಾ localhost ಮೂಲಕ ನಕ್ಷೆ ತೆರೆಯಿರಿ. ಇತರ ಸಾಧನದ HTTP ಕೊಂಡಿಗೆ ಸ್ಥಳ ಅನುಮತಿ ಇಲ್ಲ.|इस डिवाइस पर नक्शे को HTTPS या localhost से खोलें। दूसरे कंप्यूटर का HTTP लिंक स्थान नहीं माँग सकता।
Route preview · illustrative buildings|ಮಾರ್ಗ ನೋಟ · ಮಾದರಿ ಕಟ್ಟಡಗಳು|मार्ग पूर्वावलोकन · अनुमानित भवन
Blue line shows the planned route. Paths, facades and entrance positions are approximate. Confirm access on site.|ನೀಲಿ ಗೆರೆ ಯೋಜಿತ ಮಾರ್ಗ. ದಾರಿ, ಕಟ್ಟಡ ಮತ್ತು ಪ್ರವೇಶ ಅಂದಾಜು. ಸ್ಥಳದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.|नीली रेखा नियोजित मार्ग है। रास्ते, भवन और प्रवेश अनुमानित हैं। स्थल पर जाँचें।
Language|ಭಾಷೆ|भाषा
Interface|ಪರದೆ ವಿನ್ಯಾಸ|इंटरफ़ेस
Map colours|ನಕ್ಷೆಯ ಬಣ್ಣಗಳು|नक्शे के रंग
Reduce small GPS jumps|ಸಣ್ಣ ಜಿಪಿಎಸ್ ಜಿಗಿತ ಕಡಿಮೆ ಮಾಡಿ|GPS में हल्के बदलाव घटाएँ
Vibrate before turns|ತಿರುವಿಗೆ ಮುನ್ನ ಕಂಪನ|मोड़ से पहले कंपन
Name landmarks at turns|ತಿರುವಿನಲ್ಲಿ ಸ್ಥಳಗಳ ಹೆಸರು|मोड़ पर पहचान के स्थान
Battery saver · lower rendering and next GPS request precision|ಬ್ಯಾಟರಿ ಉಳಿತಾಯ · ದೃಶ್ಯ ವೇಗ ಮತ್ತು ಮುಂದಿನ ಜಿಪಿಎಸ್ ನಿಖರತೆ ಕಡಿಮೆ|बैटरी बचत · दृश्य गति और अगले GPS अनुरोध की सटीकता कम
Apply settings|ಆಯ್ಕೆಗಳನ್ನು ಅನ್ವಯಿಸಿ|सेटिंग लागू करें
Online layers|ಆನ್‌ಲೈನ್ ಪದರಗಳು|ऑनलाइन परतें
Only campus coordinates are requested. These services need internet access.|ಕ್ಯಾಂಪಸ್ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಮಾತ್ರ ಬಳಸುತ್ತೇವೆ. ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯ.|केवल परिसर के निर्देशांक भेजे जाते हैं। इंटरनेट आवश्यक है।
Hide satellite|ಉಪಗ್ರಹ ಚಿತ್ರ ಮರೆಮಾಡಿ|उपग्रह दृश्य छिपाएँ
Satellite · Esri|ಉಪಗ್ರಹ · Esri|उपग्रह · Esri
Load campus weather|ಪರಿಸರದ ಹವಾಮಾನ ನೋಡಿ|परिसर का मौसम देखें
Clear effects|ಪರಿಣಾಮ ತೆಗೆದುಹಾಕಿ|प्रभाव हटाएँ
Saved|ಉಳಿಸಲಾಗಿದೆ|सहेजा गया
Save|ಉಳಿಸಿ|सहेजें
Weather unavailable|ಹವಾಮಾನ ಲಭ್ಯವಿಲ್ಲ|मौसम उपलब्ध नहीं
Missing weather data|ಹವಾಮಾನ ಮಾಹಿತಿ ಇಲ್ಲ|मौसम का डेटा नहीं मिला
Weather effects off|ಹವಾಮಾನ ಪರಿಣಾಮ ನಿಂತಿದೆ|मौसम के प्रभाव बंद
Copied|ನಕಲಿಸಲಾಗಿದೆ|कॉपी हुआ
Directions|ದಿಕ್ಕುಗಳು|दिशाएँ
Start here|ಇಲ್ಲಿ ಪ್ರಾರಂಭಿಸಿ|यहाँ से शुरू करें
Floors|ಮಹಡಿಗಳು|मंज़िलें
Favourites|ಮೆಚ್ಚಿನವು|पसंदीदा
Recent|ಇತ್ತೀಚಿನವು|हाल के स्थान
Clear history|ಇತಿಹಾಸ ಅಳಿಸಿ|इतिहास मिटाएँ
Check entry restrictions before visiting.|ಭೇಟಿಗೂ ಮುನ್ನ ಪ್ರವೇಶ ನಿರ್ಬಂಧ ಪರಿಶೀಲಿಸಿ.|जाने से पहले प्रवेश की पाबंदियाँ जाँचें।
My GPS|ನನ್ನ ಜಿಪಿಎಸ್|मेरा GPS
Near|ಹತ್ತಿರ|आसपास
Find a place or ask “Where is the canteen?”|ಸ್ಥಳ ಹುಡುಕಿ ಅಥವಾ “ಕ್ಯಾಂಟೀನ್ ಎಲ್ಲಿದೆ?” ಎಂದು ಕೇಳಿ|स्थान खोजें या पूछें “कैंटीन कहाँ है?”
Voice search|ಧ್ವನಿ ಹುಡುಕಾಟ|आवाज़ से खोजें
Find|ಹುಡುಕಿ|खोजें
Answers use the campus directory. Your browser may send speech to its voice service.|ಉತ್ತರಗಳು ಸ್ಥಳ ಪಟ್ಟಿಯನ್ನು ಬಳಸುತ್ತವೆ. ಬ್ರೌಸರ್ ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಸೇವೆಗೆ ಕಳುಹಿಸಬಹುದು.|जवाब परिसर सूची से मिलते हैं। ब्राउज़र आवाज़ अपनी सेवा को भेज सकता है।
Try a campus name, hostel, parking, sport or hospital.|ಹಾಸ್ಟೆಲ್, ಪಾರ್ಕಿಂಗ್, ಕ್ರೀಡೆ ಅಥವಾ ಆಸ್ಪತ್ರೆ ಹುಡುಕಿ.|छात्रावास, पार्किंग, खेल या अस्पताल खोजें।
Listening…|ಕೇಳುತ್ತಿದ್ದೇನೆ…|सुन रहे हैं…
No route|ಮಾರ್ಗವಿಲ್ಲ|कोई रास्ता नहीं
Next stop|ಮುಂದಿನ ನಿಲುಗಡೆ|अगला पड़ाव
Add stop|ನಿಲುಗಡೆ ಸೇರಿಸಿ|पड़ाव जोड़ें
Clear|ತೆರವುಗೊಳಿಸಿ|हटाएँ
Open first leg|ಮೊದಲ ಹಂತ ತೆರೆಯಿರಿ|पहला चरण खोलें
Select a different stop|ಬೇರೆ ನಿಲುಗಡೆ ಆಯ್ಕೆಮಾಡಿ|दूसरा पड़ाव चुनें
Up to 12 stops|ಗರಿಷ್ಠ 12 ನಿಲುಗಡೆ|अधिकतम 12 पड़ाव
Optimising…|ಕ್ರಮ ಸುಧಾರಣೆ…|क्रम सुधार रहे हैं…
Shortest stop order|ಕಡಿಮೆ ದೂರದ ಕ್ರಮ|सबसे छोटे मार्ग का क्रम
Next →|ಮುಂದೆ →|अगला →
End|ಮುಕ್ತಾಯ|समाप्त
Walk between landmarks, explore each stop and use Ground preview for a moving view. These are modelled scenes.|ಗುರುತುಗಳ ನಡುವೆ ನಡೆಯಿರಿ. ಚಲಿಸುವ ನೋಟಕ್ಕೆ ನೆಲಮಟ್ಟದ ಮಾದರಿ ಬಳಸಿ.|चिह्नों के बीच चलें। चलते हुए दृश्य के लिए ज़मीनी पूर्वावलोकन चुनें। ये मॉडल हैं।
Engineering orientation|ಎಂಜಿನಿಯರಿಂಗ್ ಪರಿಚಯ|इंजीनियरिंग परिचय
Medical orientation|ವೈದ್ಯಕೀಯ ಪರಿಚಯ|मेडिकल परिचय
Destination|ಗಮ್ಯಸ್ಥಾನ|गंतव्य
Speed on foot · km/h|ನಡಿಗೆ ವೇಗ · ಕಿಮೀ/ಗಂ|पैदल गति · किमी/घंटा
Trip progress|ಪ್ರಯಾಣದ ಪ್ರಗತಿ|यात्रा की प्रगति
Play / pause|ಚಾಲನೆ / ವಿರಾಮ|चलाएँ / रोकें
Simulated progress only. GPS stays unchanged.|ಇದು ಮಾದರಿ ಮಾತ್ರ. ಜಿಪಿಎಸ್ ಬದಲಾಗುವುದಿಲ್ಲ.|केवल सिमुलेशन। GPS नहीं बदलता।
Choose two connected places|ಸಂಪರ್ಕವಿರುವ ಎರಡು ಸ್ಥಳಗಳನ್ನು ಆರಿಸಿ|दो जुड़े स्थान चुनें
Campus parking|ಕ್ಯಾಂಪಸ್ ಪಾರ್ಕಿಂಗ್|परिसर पार्किंग
Save my GPS position|ಜಿಪಿಎಸ್ ಸ್ಥಾನ ಉಳಿಸಿ|मेरा GPS स्थान सहेजें
Show pin on map|ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತು ತೋರಿಸಿ|नक्शे पर पिन दिखाएँ
Remove pin|ಗುರುತು ಅಳಿಸಿ|पिन हटाएँ
The yellow pin is stored on this device until removed. Check parking permissions.|ಹಳದಿ ಗುರುತು ಅಳಿಸುವವರೆಗೆ ಇಲ್ಲೇ ಉಳಿಯುತ್ತದೆ. ಪಾರ್ಕಿಂಗ್ ಅನುಮತಿ ಪರಿಶೀಲಿಸಿ.|पीला पिन हटाए जाने तक यहीं रहता है। पार्किंग अनुमति जाँचें।
A recent campus GPS reading within ±25 m is needed.|±25 ಮೀ ಒಳಗಿನ ಇತ್ತೀಚಿನ ಜಿಪಿಎಸ್ ಬೇಕು.|±25 मी के अंदर हाल का GPS चाहिए।
Class|ತರಗತಿ|कक्षा
Display name|ಪ್ರದರ್ಶನ ಹೆಸರು|प्रदर्शित नाम
Save profile|ವಿವರ ಉಳಿಸಿ|प्रोफ़ाइल सहेजें
Leave guest mode|ಅತಿಥಿ ಸ್ಥಿತಿಯಿಂದ ಹೊರಬನ್ನಿ|अतिथि मोड छोड़ें
Use as guest|ಅತಿಥಿಯಾಗಿ ಬಳಸಿ|अतिथि मोड
Temporary session. Leaving discards guest entries.|ತಾತ್ಕಾಲಿಕ ಬಳಕೆ. ಹೊರಬಂದಾಗ ಅತಿಥಿ ದಾಖಲೆ ಅಳಿಯುತ್ತವೆ.|अस्थायी सत्र। बाहर निकलने पर अतिथि प्रविष्टियाँ मिटेंगी।
Saved on this device. Guest mode hides your personal lists.|ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ಅತಿಥಿ ಮೋಡ್ ವೈಯಕ್ತಿಕ ಪಟ್ಟಿ ಮರೆಮಾಡುತ್ತದೆ.|इस डिवाइस पर सहेजा। अतिथि मोड निजी सूचियाँ छिपाता है।
Add to schedule|ವೇಳಾಪಟ್ಟಿಗೆ ಸೇರಿಸಿ|समय सारणी में जोड़ें
Exam|ಪರೀಕ್ಷೆ|परीक्षा
Event|ಕಾರ್ಯಕ್ರಮ|कार्यक्रम
Title|ಶೀರ್ಷಿಕೆ|शीर्षक
Local date and time|ಸ್ಥಳೀಯ ದಿನಾಂಕ ಮತ್ತು ಸಮಯ|स्थानीय तारीख और समय
Venue|ಸ್ಥಳ|स्थान
Repeat weekly|ವಾರಕ್ಕೊಮ್ಮೆ|हर सप्ताह
Save to timetable|ವೇಳಾಪಟ್ಟಿಯಲ್ಲಿ ಉಳಿಸಿ|समय सारणी में सहेजें
Enter a title and valid time|ಶೀರ್ಷಿಕೆ ಮತ್ತು ಸಮಯ ನಮೂದಿಸಿ|शीर्षक और सही समय भरें
Lost|ಕಳೆದುಹೋದ|खोया
Found|ಸಿಕ್ಕಿದೆ|मिला
Notice|ಸೂಚನೆ|सूचना
Announcement|ಪ್ರಕಟಣೆ|घोषणा
Message · avoid personal details|ಸಂದೇಶ · ಖಾಸಗಿ ವಿವರ ಬೇಡ|संदेश · निजी जानकारी न दें
Event date, if applicable|ಅನ್ವಯಿಸಿದರೆ ಕಾರ್ಯಕ್ರಮ ದಿನಾಂಕ|लागू हो तो कार्यक्रम की तारीख
Submit for moderation|ಪರಿಶೀಲನೆಗೆ ಕಳುಹಿಸಿ|समीक्षा के लिए भेजें
Save local post|ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಿ|स्थानीय पोस्ट सहेजें
Approved posts become public.|ಅನುಮೋದಿತ ಪ್ರಕಟಣೆ ಸಾರ್ವಜನಿಕವಾಗುತ್ತದೆ.|स्वीकृत पोस्ट सार्वजनिक होती हैं।
These entries stay on this device.|ದಾಖಲೆಗಳು ಈ ಸಾಧನದಲ್ಲೇ ಇರುತ್ತವೆ.|प्रविष्टियाँ इसी डिवाइस पर रहेंगी।
No notices yet.|ಸೂಚನೆಗಳಿಲ್ಲ.|अभी कोई सूचना नहीं।
Add a message|ಸಂದೇಶ ಸೇರಿಸಿ|संदेश जोड़ें
Trusted contact number|ವಿಶ್ವಾಸಾರ್ಹ ಸಂಪರ್ಕ ಸಂಖ್ಯೆ|विश्वसनीय संपर्क नंबर
Save contact|ಸಂಪರ್ಕ ಉಳಿಸಿ|संपर्क सहेजें
Share SOS message|ಸಹಾಯ ಸಂದೇಶ ಹಂಚಿ|SOS संदेश साझा करें
You choose the recipient and confirm sending. No emergency service is contacted automatically.|ಸ್ವೀಕರಿಸುವವರನ್ನು ಆರಿಸಿ ಕಳುಹಿಸಿ. ತುರ್ತು ಸೇವೆಗೆ ಸ್ವಯಂ ಸಂಪರ್ಕವಾಗುವುದಿಲ್ಲ.|प्राप्तकर्ता चुनकर भेजें। आपात सेवा से अपने आप संपर्क नहीं होता।
Report a hazard|ಅಪಾಯ ವರದಿ ಮಾಡಿ|खतरे की सूचना दें
Obstruction or hazard|ತಡೆ ಅಥವಾ ಅಪಾಯ|बाधा या खतरा
Submit hazard|ಅಪಾಯ ಕಳುಹಿಸಿ|खतरा भेजें
Save hazard report|ಅಪಾಯ ವರದಿ ಉಳಿಸಿ|खतरे की रिपोर्ट सहेजें
Check number|ಸಂಖ್ಯೆ ಪರಿಶೀಲಿಸಿ|नंबर जाँचें
Describe the problem|ಸಮಸ್ಯೆ ವಿವರಿಸಿ|समस्या बताएँ
Saved locally. No message sent.|ಇಲ್ಲೇ ಉಳಿಸಲಾಗಿದೆ. ಸಂದೇಶ ಕಳುಹಿಸಿಲ್ಲ.|यहीं सहेजा। कोई संदेश नहीं भेजा।
No record|ದಾಖಲೆ ಇಲ್ಲ|रिकॉर्ड नहीं
Check signs|ಫಲಕ ಪರಿಶೀಲಿಸಿ|संकेत देखें
Staff sign-in ↗|ಸಿಬ್ಬಂದಿ ಪ್ರವೇಶ ↗|कर्मचारी लॉगिन ↗
Two perimeter gates. Access points are estimated. No evacuation guidance.|ಎರಡು ಮುಖ್ಯ ದ್ವಾರಗಳು. ಪ್ರವೇಶ ಅಂದಾಜು. ತುರ್ತು ತೆರವು ಮಾರ್ಗದರ್ಶನವಿಲ್ಲ.|दो मुख्य द्वार। प्रवेश अनुमानित हैं। आपात निकासी निर्देश नहीं हैं।
Share current GPS once|ಈಗಿನ ಜಿಪಿಎಸ್ ಒಮ್ಮೆ ಹಂಚಿ|वर्तमान GPS एक बार साझा करें
Share live link|ನೇರ ಕೊಂಡಿ ಹಂಚಿ|लाइव लिंक साझा करें
Stop sharing|ಹಂಚಿಕೆ ನಿಲ್ಲಿಸಿ|साझा करना रोकें
Start 15-minute sharing|15 ನಿಮಿಷ ಹಂಚಿ|15 मिनट साझा करें
Remove shared pin|ಹಂಚಿದ ಗುರುತು ಅಳಿಸಿ|साझा पिन हटाएँ
No fresh GPS fix|ಹೊಸ ಜಿಪಿಎಸ್ ಓದು ಇಲ್ಲ|ताज़ा GPS नहीं
Unknown campus code|ಅಪರಿಚಿತ ಕ್ಯಾಂಪಸ್ ಕೋಡ್|अज्ञात परिसर कोड
Confirm that this sign matches your location. This sets a manual start.|ಈ ಗುರುತು ನಿಮ್ಮ ಸ್ಥಳಕ್ಕೆ ಹೊಂದಿದರೆ ದೃಢೀಕರಿಸಿ. ಇದು ಆರಂಭದ ಸ್ಥಾನವಾಗುತ್ತದೆ.|संकेत और स्थान का मिलान करें। यह शुरुआत तय करेगा।
I am here|ನಾನು ಇಲ್ಲಿದ್ದೇನೆ|मैं यहाँ हूँ
Use as destination|ಗಮ್ಯಸ್ಥಾನವಾಗಿ ಬಳಸಿ|गंतव्य बनाएँ
Place code or link, e.g. SIET:8|ಸ್ಥಳ ಕೋಡ್ ಅಥವಾ ಕೊಂಡಿ SIET:8|स्थान कोड या लिंक जैसे SIET:8
Check code|ಕೋಡ್ ಪರಿಶೀಲಿಸಿ|कोड जाँचें
Scan with camera|ಕ್ಯಾಮೆರಾದಲ್ಲಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ|कैमरे से स्कैन करें
Open camera|ಕ್ಯಾಮೆರಾ ತೆರೆಯಿರಿ|कैमरा खोलें
Experimental bearing to the selected entrance. It can point through walls. Follow the mapped path. Use outdoors while stationary.|ಪ್ರಾಯೋಗಿಕ ದಿಕ್ಕು ಗೋಡೆ ಮೂಲಕ ತೋರಿಸಬಹುದು. ನಕ್ಷೆಯ ಮಾರ್ಗ ಅನುಸರಿಸಿ. ಹೊರಗೆ ನಿಂತು ಬಳಸಿ.|प्रयोगात्मक दिशा दीवार के पार हो सकती है। नक्शे का मार्ग अपनाएँ। बाहर रुककर इस्तेमाल करें।
Waiting for GPS|ಜಿಪಿಎಸ್ ನಿರೀಕ್ಷೆ|GPS की प्रतीक्षा
Stairs|ಮೆಟ್ಟಿಲು|सीढ़ियाँ
Room|ಕೊಠಡಿ|कमरा
Corridor|ಹಜಾರ|गलियारा
Lift|ಲಿಫ್ಟ್|लिफ्ट
Building|ಕಟ್ಟಡ|भवन
Invalid plan|ತಪ್ಪು ನಕ್ಷೆ|अमान्य नक्शा
Invalid connection|ತಪ್ಪು ಸಂಪರ್ಕ|अमान्य कनेक्शन
Connect levels using paired stairs or paired lifts.|ಜೋಡಿ ಮೆಟ್ಟಿಲು ಅಥವಾ ಲಿಫ್ಟ್ ಮೂಲಕ ಮಹಡಿ ಸಂಪರ್ಕಿಸಿ.|मंज़िलें सीढ़ी या लिफ्ट के जोड़े से जोड़ें।
Storage full. Export your draft.|ಸಂಗ್ರಹ ತುಂಬಿದೆ. ಕರಡು ರಫ್ತು ಮಾಡಿ.|जगह भर गई। ड्राफ़्ट निर्यात करें।
Outdoor directions|ಹೊರಾಂಗಣ ದಾರಿ|बाहरी मार्ग
Level|ಮಹಡಿ|मंज़िल
Search rooms and levels|ಕೊಠಡಿ ಮತ್ತು ಮಹಡಿ ಹುಡುಕಿ|कमरे और मंज़िलें खोजें
Find a room in this diagram|ಈ ನಕ್ಷೆಯಲ್ಲಿ ಕೊಠಡಿ ಹುಡುಕಿ|इस नक्शे में कमरा खोजें
Room or landmark|ಕೊಠಡಿ ಅಥವಾ ಗುರುತು|कमरा या पहचान
Exclude stair nodes|ಮೆಟ್ಟಿಲು ಬಿಟ್ಟು|सीढ़ियों को छोड़ें
Trace indoor route|ಒಳ ಮಾರ್ಗ ತೋರಿಸಿ|अंदर का मार्ग दिखाएँ
Edit floor diagram|ಮಹಡಿ ನಕ್ಷೆ ತಿದ್ದಿ|मंज़िल का नक्शा बदलें
Name a point, choose its type and tap the grid to place it. Drag to adjust. Connect points only along real corridors. Level 0 is ground.|ಹೆಸರು ಮತ್ತು ವಿಧ ಆಯ್ಕೆ ಮಾಡಿ ಜಾಲ ಒತ್ತಿ. ಎಳೆದು ಸರಿಪಡಿಸಿ. ನಿಜವಾದ ಹಜಾರದಲ್ಲೇ ಜೋಡಿಸಿ. 0 ನೆಲಮಹಡಿ.|नाम और प्रकार चुनकर ग्रिड पर दबाएँ। खींचकर बदलें। केवल असली गलियारों पर जोड़ें। 0 भूतल है।
Link From and To|ಆರಂಭ ಮತ್ತು ಅಂತ್ಯ ಜೋಡಿಸಿ|शुरू और अंत जोड़ें
Unlink|ಸಂಪರ್ಕ ತೆಗೆದುಹಾಕಿ|कनेक्शन हटाएँ
Delete To|ಗಮ್ಯ ಬಿಂದು ಅಳಿಸಿ|अंतिम बिंदु हटाएँ
Export JSON|JSON ರಫ್ತು|JSON निर्यात
Import JSON|JSON ಆಮದು|JSON आयात
Load campus plan|ನಕ್ಷೆ ತರಿಸಿ|परिसर नक्शा लाएँ
Publish as admin|ನಿರ್ವಾಹಕರಾಗಿ ಪ್ರಕಟಿಸಿ|व्यवस्थापक के रूप में प्रकाशित करें
Drag to rotate · schematic only|ತಿರುಗಿಸಲು ಎಳೆಯಿರಿ · ಮಾದರಿ ಮಾತ್ರ|घुमाने के लिए खींचें · केवल मॉडल
Leave names blank for automatic numbering. Draw corridors by tapping successive points.|ಸ್ವಯಂ ಸಂಖ್ಯೆಗೆ ಹೆಸರು ಖಾಲಿ ಬಿಡಿ. ಬಿಂದು ಒತ್ತಿ ಹಜಾರ ರಚಿಸಿ.|अपने आप नंबर देने के लिए नाम खाली रखें। बिंदु दबाकर गलियारा बनाएँ।
Floor image · local reference|ಮಹಡಿ ಚಿತ್ರ · ಸ್ಥಳೀಯ ಉಲ್ಲೇಖ|मंज़िल चित्र · स्थानीय संदर्भ
No points yet|ಬಿಂದು ಇಲ್ಲ|कोई बिंदु नहीं
All points connected|ಎಲ್ಲ ಬಿಂದುಗಳು ಸಂಪರ್ಕಿತ|सभी बिंदु जुड़े हैं
No connection recorded.|ಸಂಪರ್ಕ ದಾಖಲಾಗಿಲ್ಲ.|कोई कनेक्शन दर्ज नहीं।
Select two different points.|ಎರಡು ಬೇರೆ ಬಿಂದುಗಳನ್ನು ಆರಿಸಿ.|दो अलग बिंदु चुनें।
No matching rooms|ಕೊಠಡಿ ಸಿಗಲಿಲ್ಲ|कमरा नहीं मिला
File too large|ಫೈಲ್ ದೊಡ್ಡದಾಗಿದೆ|फ़ाइल बहुत बड़ी है
Wrong building|ತಪ್ಪು ಕಟ್ಟಡ|गलत भवन
Place|ಸ್ಥಳ|स्थान
Category|ವರ್ಗ|श्रेणी
No places yet.|ಸ್ಥಳಗಳಿಲ್ಲ.|अभी कोई स्थान नहीं।
★ Saved|★ ಉಳಿಸಲಾಗಿದೆ|★ सहेजा
☆ Save|☆ ಉಳಿಸಿ|☆ सहेजें
day|ಹಗಲು|दिन
night|ರಾತ್ರಿ|रात
sunrise|ಸೂರ್ಯೋದಯ|सूर्योदय
sunset|ಸೂರ್ಯಾಸ್ತ|सूर्यास्त
auto|ಸ್ವಯಂ|स्वचालित
dark|ಗಾಢ|गहरा
light|ಬೆಳಕು|हल्का
classic|ಮೂಲ|मूल
coast|ಕರಾವಳಿ|तट
forest|ಅರಣ್ಯ|वन
sand|ಮರಳು|रेत
walk|ನಡಿಗೆ|पैदल
car|ಕಾರು|कार
bike|ಬೈಕ್|बाइक
cycle|ಸೈಕಲ್|साइकिल
Good|ಉತ್ತಮ|अच्छा
Weak|ದುರ್ಬಲ|कमज़ोर
Fair|ಸಾಧಾರಣ|सामान्य
Stale|ಹಳೆಯ ಓದು|पुराना
Estimated walking speed|ಅಂದಾಜು ನಡಿಗೆ ವೇಗ|अनुमानित चाल
Personal estimate|ವೈಯಕ್ತಿಕ ಅಂದಾಜು|निजी अनुमान
Default pace|ಮೂಲ ವೇಗ|सामान्य चाल
No walks recorded|ನಡಿಗೆ ದಾಖಲಾಗಿಲ್ಲ|कोई पैदल यात्रा नहीं
Calculating…|ಲೆಕ್ಕ ಹಾಕಲಾಗುತ್ತಿದೆ…|गणना जारी…
Ready offline|ಆಫ್‌ಲೈನ್ ಸಿದ್ಧ|ऑफ़लाइन तैयार
Offline cache unavailable|ಆಫ್‌ಲೈನ್ ಸಂಗ್ರಹ ಲಭ್ಯವಿಲ್ಲ|ऑफ़लाइन संग्रह उपलब्ध नहीं
Screen lock active|ಪರದೆ ಸಕ್ರಿಯ|स्क्रीन चालू
Screen lock available|ಪರದೆ ಸಕ್ರಿಯಗೊಳಿಸಬಹುದು|स्क्रीन लॉक उपलब्ध
Screen lock unavailable|ಪರದೆ ಸಕ್ರಿಯಗೊಳಿಸಲಾಗುವುದಿಲ್ಲ|स्क्रीन लॉक उपलब्ध नहीं
Based on reported accuracy and age, not radio strength.|ನಿಖರತೆ ಮತ್ತು ಓದಿನ ಸಮಯ ಆಧರಿಸಿದ ಅಂದಾಜು.|सटीकता और समय पर आधारित अनुमान।
The route link never includes your GPS coordinates.|ಮಾರ್ಗ ಕೊಂಡಿ ನಿಮ್ಮ ಜಿಪಿಎಸ್ ಸ್ಥಾನ ಹಂಚುವುದಿಲ್ಲ.|मार्ग लिंक में आपके GPS निर्देशांक नहीं हैं।
Select a start or wait for GPS|ಆರಂಭ ಆರಿಸಿ ಅಥವಾ ಜಿಪಿಎಸ್ ನಿರೀಕ್ಷಿಸಿ|शुरुआत चुनें या GPS की प्रतीक्षा करें
Try “from Engineering to Hospital”|“ಎಂಜಿನಿಯರಿಂಗ್ ಇಂದ ಆಸ್ಪತ್ರೆ ಗೆ” ಪ್ರಯತ್ನಿಸಿ|“इंजीनियरिंग से अस्पताल तक” आज़माएँ
Vehicles and walkers are simulations. Motion pauses with battery saver or reduced motion.|ವಾಹನಗಳೂ ಪಾದಚಾರಿಗಳೂ ಮಾದರಿಗಳಾಗಿವೆ. ಬ್ಯಾಟರಿ ಉಳಿತಾಯ ಅಥವಾ ಕಡಿಮೆ ಚಲನೆಯಲ್ಲಿ ನಿಲ್ಲುತ್ತವೆ.|वाहन और यात्री सिमुलेशन हैं। बैटरी बचत या कम गति में रुकेंगे।
Enable WebGL and turn off reduced motion.|WebGL ಸಕ್ರಿಯಗೊಳಿಸಿ ಮತ್ತು ಕಡಿಮೆ ಚಲನೆ ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಿ.|WebGL चालू और कम गति बंद करें।
Choose a spot within 20 m of a clear path. The pin snaps to the walking network.|ತೆರೆದ ದಾರಿಯಿಂದ 20 ಮೀ ಒಳಗೆ ಆಯ್ಕೆಮಾಡಿ. ಗುರುತು ದಾರಿಗೆ ಹೊಂದುತ್ತದೆ.|खुले रास्ते के 20 मी के अंदर स्थान चुनें। पिन रास्ते से जुड़ता है।
Open the HTTPS site|HTTPS ತಾಣ ತೆರೆಯಿರಿ|HTTPS साइट खोलें
Reminders appear while the page is open. Walking times use the selected origin.|ಪುಟ ತೆರೆದಾಗ ಜ್ಞಾಪನೆ ಕಾಣುತ್ತದೆ. ನಡಿಗೆ ಸಮಯ ಆಯ್ದ ಆರಂಭದಿಂದ.|पेज खुला होने पर याद दिलाएँगे। चलने का समय चुनी शुरुआत से है।
Match the venue to a campus name. Supports single and weekly events.|ಕ್ಯಾಂಪಸ್ ಹೆಸರಿನ ಸ್ಥಳ ಬಳಸಿ. ಒಮ್ಮೆ ಅಥವಾ ವಾರದ ಕಾರ್ಯಕ್ರಮಗಳು.|परिसर का नाम भरें। एक बार और साप्ताहिक कार्यक्रम समर्थित।
Includes language, map, display and navigation preferences. Excludes GPS, reports, contacts and schedules.|ಭಾಷೆ, ನಕ್ಷೆ, ಪರದೆ ಮತ್ತು ಮಾರ್ಗ ಆಯ್ಕೆಗಳು ಮಾತ್ರ. ಜಿಪಿಎಸ್, ಸಂಪರ್ಕ, ವರದಿ, ವೇಳಾಪಟ್ಟಿ ಸೇರಿಲ್ಲ.|केवल भाषा, नक्शा, प्रदर्शन और मार्ग सेटिंग। GPS, संपर्क, रिपोर्ट और समय सारणी शामिल नहीं।
Use your browser menu to install or add to Home Screen.|ಬ್ರೌಸರ್ ಮೆನುವಿನಿಂದ ಸ್ಥಾಪಿಸಿ ಅಥವಾ ಮುಖಪುಟಕ್ಕೆ ಸೇರಿಸಿ.|ब्राउज़र मेनू से इंस्टॉल करें या होम स्क्रीन पर जोड़ें।
Use the HTTPS website to enable offline access.|ಆಫ್‌ಲೈನ್ ಬಳಕೆಗೆ HTTPS ತಾಣ ತೆರೆಯಿರಿ.|ऑफ़लाइन उपयोग के लिए HTTPS वेबसाइट खोलें।
Reverse route|ಮಾರ್ಗ ಹಿಮ್ಮುಖಗೊಳಿಸಿ|उल्टा मार्ग
Return to start|ಆರಂಭಕ್ಕೆ ಹಿಂತಿರುಗಿ|शुरुआत पर लौटें
Share route|ಮಾರ್ಗ ಹಂಚಿ|मार्ग साझा करें
Amber shows the other route|ಹಳದಿ ಬಣ್ಣ ಪರ್ಯಾಯ ಮಾರ್ಗ|पीला रंग वैकल्पिक मार्ग है
Remaining|ಬಾಕಿ|शेष
Distance remaining|ಉಳಿದ ದೂರ|शेष दूरी
Resume|ಮುಂದುವರಿಸಿ|फिर शुरू करें
Paused|ವಿರಾಮ|रुका हुआ
Repeat turn|ತಿರುವನ್ನು ಪುನರಾವರ್ತಿಸಿ|मोड़ दोहराएँ
GPS restored|ಜಿಪಿಎಸ್ ಮರುಸಂಪರ್ಕ|GPS वापस मिला
Pick a point near an open path|ತೆರೆದ ದಾರಿಯ ಬಳಿ ಆಯ್ಕೆ ಮಾಡಿ|खुले रास्ते के पास चुनें
Tap the map near a path|ದಾರಿ ಬಳಿ ನಕ್ಷೆ ಒತ್ತಿ|रास्ते के पास नक्शे पर दबाएँ
At door · open indoor route|ಬಾಗಿಲ ಬಳಿ · ಒಳ ಮಾರ್ಗ ತೆರೆಯಿರಿ|दरवाज़े पर · अंदर का मार्ग खोलें
Campus flyover|ಪರಿಸರದ ವೈಮಾನಿಕ ನೋಟ|परिसर का हवाई दृश्य
End flyover|ವೈಮಾನಿಕ ನೋಟ ಮುಗಿಸಿ|हवाई दृश्य रोकें
Water and foliage|ನೀರು ಮತ್ತು ಎಲೆಗಳು|पानी और पत्तियाँ
Simulated traffic and pedestrians|ವಾಹನ ಮತ್ತು ಪಾದಚಾರಿ ಮಾದರಿ|वाहन और पैदल यात्री सिमुलेशन
Open roofs|ಛಾವಣಿ ತೆರೆಯಿರಿ|छतें खोलें
Transparent buildings on routes|ಮಾರ್ಗದಲ್ಲಿ ಪಾರದರ್ಶಕ ಕಟ್ಟಡಗಳು|मार्ग पर पारदर्शी इमारतें
Apply in 3D|3D ಯಲ್ಲಿ ಅನ್ವಯಿಸಿ|3D में लागू करें
Daylight|ಹಗಲಿನ ಬೆಳಕು|दिन का प्रकाश
Pick on map|ನಕ್ಷೆಯಲ್ಲಿ ಆರಿಸಿ|नक्शे पर चुनें
Enable GPS|ಜಿಪಿಎಸ್ ಚಾಲನೆ|GPS चालू करें
Keep screen awake during navigation|ಮಾರ್ಗದರ್ಶನದಲ್ಲಿ ಪರದೆ ಸಕ್ರಿಯವಾಗಿರಲಿ|मार्गदर्शन में स्क्रीन चालू रखें
Zoom near turns|ತಿರುವಿನಲ್ಲಿ ನೋಟ ಹಿಗ್ಗಿಸಿ|मोड़ पर ज़ूम करें
Route deviations|ಮಾರ್ಗ ಬದಲಾವಣೆಗಳು|मार्ग से विचलन
Clear deviations|ಬದಲಾವಣೆ ಅಳಿಸಿ|विचलन मिटाएँ
Walking by day|ದಿನದ ನಡಿಗೆ|रोज़ की पैदल दूरी
Frequent arrivals|ಆಗಾಗ್ಗೆ ಭೇಟಿ|अक्सर गए स्थान
Most opened|ಹೆಚ್ಚು ತೆರೆದ ಸ್ಥಳಗಳು|सबसे ज़्यादा खुले स्थान
Reset activity|ಚಟುವಟಿಕೆ ಅಳಿಸಿ|गतिविधि मिटाएँ
Folders|ಕಡತಗಳು|फ़ोल्डर
New folder|ಹೊಸ ಕಡತ|नया फ़ोल्डर
Delete folder|ಕಡತ ಅಳಿಸಿ|फ़ोल्डर हटाएँ
Create|ರಚಿಸಿ|बनाएँ
Add|ಸೇರಿಸಿ|जोड़ें
Remove|ತೆಗೆದುಹಾಕಿ|हटाएँ
Walking from|ನಡಿಗೆ ಆರಂಭ|पैदल शुरुआत
Walking time|ನಡಿಗೆ ಸಮಯ|पैदल समय
Any time|ಯಾವುದೇ ಸಮಯ|कोई भी समय
With photos|ಚಿತ್ರಗಳೊಂದಿಗೆ|फ़ोटो सहित
Favourites only|ಮೆಚ್ಚಿನವು ಮಾತ್ರ|सिर्फ़ पसंदीदा
Suggested for you|ನಿಮಗಾಗಿ ಸಲಹೆ|आपके लिए सुझाव
Recipient GPS|ಸ್ವೀಕರಿಸುವವರ ಜಿಪಿಎಸ್|प्राप्तकर्ता का GPS
Save QR|ಕ್ಯೂಆರ್ ಉಳಿಸಿ|QR सहेजें
Share|ಹಂಚಿ|साझा करें
Departure reminders|ಹೊರಡುವ ಜ್ಞಾಪನೆ|निकलने की याद
Extra minutes|ಹೆಚ್ಚುವರಿ ನಿಮಿಷ|अतिरिक्त मिनट
Remind me when to leave|ಹೊರಡಲು ನೆನಪಿಸಿ|निकलने का समय याद दिलाएँ
Save reminders|ಜ್ಞಾಪನೆ ಉಳಿಸಿ|याद दिलाना सहेजें
Calendar|ಕ್ಯಾಲೆಂಡರ್|कैलेंडर
Export calendar|ಕ್ಯಾಲೆಂಡರ್ ರಫ್ತು|कैलेंडर निर्यात
Import calendar|ಕ್ಯಾಲೆಂಡರ್ ಆಮದು|कैलेंडर आयात
Install app|ಆ್ಯಪ್ ಸ್ಥಾಪಿಸಿ|ऐप इंस्टॉल करें
Check for updates|ನವೀಕರಣ ಪರಿಶೀಲಿಸಿ|अपडेट जाँचें
Update ready · reload|ನವೀಕರಣ ಸಿದ್ಧ · ಮತ್ತೆ ತೆರೆಯಿರಿ|अपडेट तैयार · फिर खोलें
Preferences|ಆದ್ಯತೆಗಳು|पसंद
Back up settings|ಸೆಟ್ಟಿಂಗ್ ನಕಲಿಸಿ|सेटिंग का बैकअप
Restore settings|ಸೆಟ್ಟಿಂಗ್ ಮರುಸ್ಥಾಪಿಸಿ|सेटिंग वापस लाएँ
Duration in minutes|ಅವಧಿ ನಿಮಿಷಗಳಲ್ಲಿ|अवधि मिनटों में
Schedule conflict|ಸಮಯ ಹೊಂದುವುದಿಲ್ಲ|समय का टकराव
Optimise stops|ನಿಲುಗಡೆ ಕ್ರಮ ಸುಧಾರಿಸಿ|पड़ावों का क्रम सुधारें
Check connections|ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ|कनेक्शन जाँचें
Play route|ಮಾರ್ಗ ತೋರಿಸಿ|मार्ग चलाएँ
Floor spacing|ಮಹಡಿಗಳ ನಡುವಿನ ಅಂತರ|मंज़िलों की दूरी
Undo|ರದ್ದುಮಾಡಿ|पूर्ववत
Redo|ಮತ್ತೆ ಮಾಡಿ|फिर करें
Copy to next level|ಮುಂದಿನ ಮಹಡಿಗೆ ನಕಲಿಸಿ|अगली मंज़िल पर कॉपी करें
Draw corridor|ಹಜಾರ ರಚಿಸಿ|गलियारा खींचें
Drag a room|ಕೊಠಡಿ ಎಳೆಯಿರಿ|कमरा खींचें
Remove image|ಚಿತ್ರ ಅಳಿಸಿ|चित्र हटाएँ
Connect outdoor and indoor routes|ಹೊರ ಮತ್ತು ಒಳ ಮಾರ್ಗ ಜೋಡಿಸಿ|बाहरी और अंदरूनी मार्ग जोड़ें
Outdoor door|ಹೊರ ಬಾಗಿಲು|बाहरी दरवाज़ा
Matching indoor entrance|ಒಳ ಪ್ರವೇಶ|अंदर का प्रवेश
Navigate to door, then room|ಬಾಗಿಲಿನಿಂದ ಕೊಠಡಿಗೆ ಮಾರ್ಗ|दरवाज़े से कमरे का मार्ग
No plan recorded for this level|ಈ ಮಹಡಿಗೆ ನಕ್ಷೆ ಇಲ್ಲ|इस मंज़िल का नक्शा नहीं है
`;
  function extendLanguage() {
    var _a, _b;
    Object.assign(hindi, Object.fromEntries(`Confidence|विश्वास
very low|बहुत कम
low|कम
moderate|मध्यम
Junction gaps|चौराहे के अंतर
Wheelchair|व्हीलचेयर
East road end|पूर्वी सड़क का अंत
West road end|पश्चिमी सड़क का अंत
No verified route for this mode|इस साधन के लिए सत्यापित रास्ता नहीं
Avoid estimated junctions|अनुमानित चौराहे छोड़ें
Road stop reached|सड़क के पड़ाव पर पहुँचे
GPS unavailable · Choose a start|GPS उपलब्ध नहीं · शुरुआत चुनें
Too far from road|सड़क से बहुत दूर
No surveyed entrance|सर्वेक्षित प्रवेश नहीं
Unmapped gap|अनचिह्नित अंतर
Photos|तस्वीरें
Same road stop|वही सड़क पड़ाव
Road only|केवल सड़क
Turn guidance|मोड़ के निर्देश
East portico|पूर्वी बरामदा
Shared entrance|साझा प्रवेश
Fountain lobby|फव्वारा लॉबी
Fountain court|फव्वारा आँगन
North courtyard|उत्तरी आँगन
Central door|मध्य द्वार
West door|पश्चिमी द्वार
East door|पूर्वी द्वार
KML gate|KML द्वार
Gate footprint supplied in KML. Arch details inferred from photos.|द्वार की जगह KML से है। मेहराब का अनुमान तस्वीरों से है।
Rotate|घुमाएँ
Face north|उत्तर ऊपर
Campus map|परिसर का नक्शा
Virtual campus|आभासी परिसर
Distance along route|मार्ग पर दूरी
Turn left|बाएँ मुड़ें
Turn right|दाएँ मुड़ें
Raise camera|कैमरा ऊपर करें
Lower camera|कैमरा नीचे करें
Reset camera|कैमरा रीसेट करें
Location denied · select a start|स्थान अनुमति नहीं · शुरुआत चुनें
Admin|व्यवस्थापक
Aerial|हवाई
Drag to orbit · Scroll to zoom|घुमाने के लिए खींचें · ज़ूम के लिए स्क्रॉल करें
North lobby|उत्तरी लॉबी
South frontage|दक्षिणी मुख
South touchline|दक्षिणी सीमा रेखा
South forecourt|दक्षिणी प्रांगण
North parking access|उत्तरी पार्किंग प्रवेश
West frontage|पश्चिमी मुख
North sideline|उत्तरी किनारा
North frontage|उत्तरी मुख
West courtyard|पश्चिमी आँगन
East side|पूर्वी ओर
Southeast frontage|दक्षिण पूर्वी मुख
North end|उत्तरी छोर
North forecourt|उत्तरी प्रांगण
West path|पश्चिमी रास्ता
North touchline|उत्तरी सीमा रेखा
Check ramps, gradients and kerbs before travelling.|यात्रा से पहले रैंप, ढलान और किनारे जाँचें।
Photo unavailable|तस्वीर उपलब्ध नहीं
Issue|समस्या
Sent for review|समीक्षा के लिए भेजा
Please enter a message|कृपया संदेश लिखें
Could not send · retry|नहीं भेज सके · फिर कोशिश करें
Estimated gate based on the road end and photos 7–8.|सड़क के अंत और तस्वीरों 7–8 के आधार पर अनुमानित प्रवेश।
Building position from KML. Access is inferred.|भवन की जगह KML से है। प्रवेश अनुमानित है।
Route preview|मार्ग पूर्वावलोकन
No movement data|गति डेटा नहीं
Report saved|रिपोर्ट सहेजी
Location lost · retry GPS|स्थान खो गया · GPS फिर आज़माएँ
Approach only|केवल पहुँच मार्ग
Choose a start|शुरुआत चुनें
Review access|प्रवेश जाँचें
Street map unavailable|सड़क नक्शा उपलब्ध नहीं
Forward|आगे
Back|पीछे
Location blocked by page policy|पेज नीति से स्थान अवरुद्ध है
Use a valid HTTPS server address.|सही HTTPS सर्वर पता डालें।
`.trim().split("\n").map((row) => row.split("|"))));
    for (const row of language16.trim().split("\n")) {
      const [en, kn, hi] = row.split("|");
      (_a = dict)[en] ?? (_a[en] = kn);
      (_b = hindi)[en] ?? (_b[en] = hi);
    }
    for (const row of interfaceRows.trim().split("\n")) {
      const [en, kn, hi] = row.split("|");
      dict[en] = kn;
      hindi[en] = hi;
    }
  }
  function translateInterface(language, t) {
    const originals = /* @__PURE__ */ new WeakMap();
    function visit(node) {
      var _a, _b;
      if (node.nodeType === 3) {
        if (node.parentElement?.closest("script,style,textarea,[data-user]")) return;
        const raw = node.nodeValue, token = raw.trim();
        if (!token) return;
        const prior = originals.get(node);
        const key2 = prior?.last === token ? prior.key : token;
        let result = t(key2);
        if (result === key2 && language() !== "en") {
          result = dynamic16(result, language());
          const dynamic = result.match(/^(Level|Leg|Time to leave|Disconnected groups|Next class|Unverified schematic|Parked|Optimising…|Imported|Screen lock active|Closed|Hazard|Report|Post|Check issue)([ ·#].*)$/);
          if (dynamic) result = t(dynamic[1]) + dynamic[2];
          result = result.split(" · ").map((part) => t(part)).join(" · ");
          for (const label of ["places", "road closures", "points. No indoor GPS. Check corridors before use."]) {
            result = result.replace(" " + label, " " + t(label));
          }
          result = result.replace(/\b(\d+) min\b/g, language() === "kn" ? "$1 ನಿಮಿ" : "$1 मिनट");
        }
        originals.set(node, { key: key2, last: result });
        if (token !== result) node.nodeValue = raw.replace(token, result);
      } else if (node.nodeType === 1) {
        if (node.hasAttribute("aria-label") && !node.hasAttribute("data-label") && node.id !== "hub") {
          (_a = node.dataset).uiLabel ?? (_a.uiLabel = node.getAttribute("aria-label"));
          node.setAttribute("aria-label", t(node.dataset.uiLabel));
        }
        if (node.hasAttribute("placeholder") && node.id !== "query") {
          (_b = node.dataset).originalPlaceholder ?? (_b.originalPlaceholder = node.placeholder);
          node.placeholder = t(node.dataset.originalPlaceholder);
        }
        for (const child of node.childNodes) visit(child);
      }
    }
    const observer = new MutationObserver((list) => {
      for (const change of list) {
        if (change.type === "attributes") visit(document.body);
        else if (change.type === "characterData") visit(change.target);
        else for (const n of change.addedNodes) visit(n);
      }
    });
    visit(document.body);
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  // frontend/pwa/install.mjs
  function installAtlas(pack2, s, t) {
    if (!pack2 || pack2.edition || location.port === "8765" || !["https:", "http:"].includes(location.protocol) || !isSecureContext) return;
    const manifest = document.createElement("link");
    manifest.rel = "manifest";
    manifest.href = "./app.webmanifest";
    document.head.append(manifest);
    let prompt, worker;
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      prompt = e;
    });
    s.install = async () => {
      if (!prompt) return;
      await prompt.prompt();
      const action = (await prompt.userChoice).outcome;
      prompt = null;
      return action === "accepted" ? "Installation requested" : "Installation cancelled";
    };
    if (!navigator.serviceWorker) return;
    const root = new URL("./", location.href).href;
    navigator.serviceWorker.getRegistrations?.().then(async (registrations) => {
      for (const old of registrations) {
        if (!old.scope.startsWith(root) || !/^v[0-9]+\/$/.test(old.scope.slice(root.length))) continue;
        if (old.active?.scriptURL !== old.scope + "offline.js") continue;
        if (await old.unregister() && "caches" in window) {
          for (const key2 of await caches.keys()) if (key2.startsWith("siet-pages:" + old.scope + ":")) await caches.delete(key2);
        }
      }
    }).catch(() => {
    });
    const rev = document.getElementById("revision");
    const ready = () => {
      if (!worker.waiting || !navigator.serviceWorker.controller) return;
      s.offlineStatus = "Update ready";
      rev.hidden = false;
      rev.textContent = "Update ready · reload";
      rev.onclick = () => {
        if (!confirm(t("Reload and end the current trip?"))) return;
        navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
        worker.waiting?.postMessage("activate");
      };
    };
    navigator.serviceWorker.register("./offline.js", { scope: "./", updateViaCache: "none" }).then((r) => {
      worker = r;
      const watch = () => r.installing?.addEventListener("statechange", ready);
      r.addEventListener("updatefound", watch);
      watch();
      ready();
      navigator.serviceWorker.ready.then(() => {
        if (!r.waiting) s.offlineStatus = pack2.scene ? "2D ready offline" : "Ready offline";
        if (!pack2.scene) return;
        s.saveMedia = () => {
          if (r.active && !r.waiting) navigator.serviceWorker.controller?.postMessage("saveMedia");
        };
        setTimeout(() => {
          const connection = navigator.connection;
          if (!document.hidden && navigator.onLine && !s.lite17 && !connection?.saveData && !/2g/.test(connection?.effectiveType || "")) s.saveMedia();
        }, 45e3);
      });
      s.checkUpdate = async () => {
        await r.update();
        ready();
      };
      const refresh = () => {
        if (!document.hidden && navigator.onLine) r.update().catch(() => {
        });
      };
      document.addEventListener("visibilitychange", refresh);
      setInterval(refresh, 6e5);
    }).catch(() => {
      s.offlineStatus = "Offline cache unavailable";
    });
  }

  // node_modules/gifenc/dist/gifenc.esm.js
  var X = { signature: "GIF", version: "89a", trailer: 59, extensionIntroducer: 33, applicationExtensionLabel: 255, graphicControlExtensionLabel: 249, imageSeparator: 44, signatureSize: 3, versionSize: 3, globalColorTableFlagMask: 128, colorResolutionMask: 112, sortFlagMask: 8, globalColorTableSizeMask: 7, applicationIdentifierSize: 8, applicationAuthCodeSize: 3, disposalMethodMask: 28, userInputFlagMask: 2, transparentColorFlagMask: 1, localColorTableFlagMask: 128, interlaceFlagMask: 64, idSortFlagMask: 32, localColorTableSizeMask: 7 };
  function F(t = 256) {
    let e = 0, s = new Uint8Array(t);
    return { get buffer() {
      return s.buffer;
    }, reset() {
      e = 0;
    }, bytesView() {
      return s.subarray(0, e);
    }, bytes() {
      return s.slice(0, e);
    }, writeByte(r) {
      n(e + 1), s[e] = r, e++;
    }, writeBytes(r, o = 0, i = r.length) {
      n(e + i);
      for (let c = 0; c < i; c++) s[e++] = r[c + o];
    }, writeBytesView(r, o = 0, i = r.byteLength) {
      n(e + i), s.set(r.subarray(o, o + i), e), e += i;
    } };
    function n(r) {
      var o = s.length;
      if (o >= r) return;
      var i = 1024 * 1024;
      r = Math.max(r, o * (o < i ? 2 : 1.125) >>> 0), o != 0 && (r = Math.max(r, 256));
      let c = s;
      s = new Uint8Array(r), e > 0 && s.set(c.subarray(0, e), 0);
    }
  }
  var O = 12;
  var J = 5003;
  var lt = [0, 1, 3, 7, 15, 31, 63, 127, 255, 511, 1023, 2047, 4095, 8191, 16383, 32767, 65535];
  function at(t, e, s, n, r = F(512), o = new Uint8Array(256), i = new Int32Array(J), c = new Int32Array(J)) {
    let x = i.length, a = Math.max(2, n);
    o.fill(0), c.fill(0), i.fill(-1);
    let l = 0, f = 0, g = a + 1, h = g, b = false, w = h, _ = (1 << w) - 1, u = 1 << g - 1, k = u + 1, B = u + 2, p = 0, A = s[0], z = 0;
    for (let y = x; y < 65536; y *= 2) ++z;
    z = 8 - z, r.writeByte(a), I(u);
    let d = s.length;
    for (let y = 1; y < d; y++) {
      t: {
        let m2 = s[y], v = (m2 << O) + A, M = m2 << z ^ A;
        if (i[M] === v) {
          A = c[M];
          break t;
        }
        let V = M === 0 ? 1 : x - M;
        for (; i[M] >= 0; ) if (M -= V, M < 0 && (M += x), i[M] === v) {
          A = c[M];
          break t;
        }
        I(A), A = m2, B < 1 << O ? (c[M] = B++, i[M] = v) : (i.fill(-1), B = u + 2, b = true, I(u));
      }
    }
    return I(A), I(k), r.writeByte(0), r.bytesView();
    function I(y) {
      for (l &= lt[f], f > 0 ? l |= y << f : l = y, f += w; f >= 8; ) o[p++] = l & 255, p >= 254 && (r.writeByte(p), r.writeBytesView(o, 0, p), p = 0), l >>= 8, f -= 8;
      if ((B > _ || b) && (b ? (w = h, _ = (1 << w) - 1, b = false) : (++w, _ = w === O ? 1 << w : (1 << w) - 1)), y == k) {
        for (; f > 0; ) o[p++] = l & 255, p >= 254 && (r.writeByte(p), r.writeBytesView(o, 0, p), p = 0), l >>= 8, f -= 8;
        p > 0 && (r.writeByte(p), r.writeBytesView(o, 0, p), p = 0);
      }
    }
  }
  var $ = at;
  function ct(t = {}) {
    let { initialCapacity: e = 4096, auto: s = true } = t, n = F(e), r = 5003, o = new Uint8Array(256), i = new Int32Array(r), c = new Int32Array(r), x = false;
    return { reset() {
      n.reset(), x = false;
    }, finish() {
      n.writeByte(X.trailer);
    }, bytes() {
      return n.bytes();
    }, bytesView() {
      return n.bytesView();
    }, get buffer() {
      return n.buffer;
    }, get stream() {
      return n;
    }, writeHeader: a, writeFrame(l, f, g, h = {}) {
      let { transparent: b = false, transparentIndex: w = 0, delay: _ = 0, palette: u = null, repeat: k = 0, colorDepth: B = 8, dispose: p = -1 } = h, A = false;
      if (s ? x || (A = true, a(), x = true) : A = Boolean(h.first), f = Math.max(0, Math.floor(f)), g = Math.max(0, Math.floor(g)), A) {
        if (!u) throw new Error("First frame must include a { palette } option");
        pt(n, f, g, u, B), it(n, u), k >= 0 && dt(n, k);
      }
      let z = Math.round(_ / 10);
      wt(n, p, z, b, w);
      let d = Boolean(u) && !A;
      ht(n, f, g, d ? u : null), d && it(n, u), yt(n, l, f, g, B, o, i, c);
    } };
    function a() {
      ft(n, "GIF89a");
    }
  }
  function wt(t, e, s, n, r) {
    t.writeByte(33), t.writeByte(249), t.writeByte(4), r < 0 && (r = 0, n = false);
    var o, i;
    n ? (o = 1, i = 2) : (o = 0, i = 0), e >= 0 && (i = e & 7), i <<= 2;
    let c = 0;
    t.writeByte(0 | i | c | o), S(t, s), t.writeByte(r || 0), t.writeByte(0);
  }
  function pt(t, e, s, n, r = 8) {
    let o = 1, i = 0, c = Z(n.length) - 1, x = o << 7 | r - 1 << 4 | i << 3 | c, a = 0, l = 0;
    S(t, e), S(t, s), t.writeBytes([x, a, l]);
  }
  function dt(t, e) {
    t.writeByte(33), t.writeByte(255), t.writeByte(11), ft(t, "NETSCAPE2.0"), t.writeByte(3), t.writeByte(1), S(t, e), t.writeByte(0);
  }
  function it(t, e) {
    let s = 1 << Z(e.length);
    for (let n = 0; n < s; n++) {
      let r = [0, 0, 0];
      n < e.length && (r = e[n]), t.writeByte(r[0]), t.writeByte(r[1]), t.writeByte(r[2]);
    }
  }
  function ht(t, e, s, n) {
    if (t.writeByte(44), S(t, 0), S(t, 0), S(t, e), S(t, s), n) {
      let r = 0, o = 0, i = Z(n.length) - 1;
      t.writeByte(128 | r | o | 0 | i);
    } else t.writeByte(0);
  }
  function yt(t, e, s, n, r = 8, o, i, c) {
    $(s, n, e, r, t, o, i, c);
  }
  function S(t, e) {
    t.writeByte(e & 255), t.writeByte(e >> 8 & 255);
  }
  function ft(t, e) {
    for (var s = 0; s < e.length; s++) t.writeByte(e.charCodeAt(s));
  }
  function Z(t) {
    return Math.max(Math.ceil(Math.log2(t)), 1);
  }

  // explore-campus/navigation/desk.mjs
  function frame(points, w, h, pad = 28) {
    const x = points.map((p) => p[0]), y = points.map((p) => p[1]);
    const a = Math.min(...x), b = Math.max(...x), c = Math.min(...y), d = Math.max(...y);
    const scale = Math.min((w - pad * 2) / Math.max(1, b - a), (h - pad * 2) / Math.max(1, d - c));
    return { scale, xy: ([x2, y2]) => [w / 2 + (x2 - (a + b) / 2) * scale, h / 2 + (y2 - (c + d) / 2) * scale], world: ([x2, y2]) => [(x2 - w / 2) / scale + (a + b) / 2, (y2 - h / 2) / scale + (c + d) / 2] };
  }
  function chart(canvas, data, points) {
    const c = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
    const view = frame(points || data.lines.flat(), w, h);
    const { xy: xy2 } = view;
    function line(ps, colour, width) {
      c.beginPath();
      for (const p of ps) c.lineTo(...xy2(p));
      c.strokeStyle = colour;
      c.lineWidth = width;
      c.lineJoin = c.lineCap = "round";
      c.stroke();
    }
    function dot(p, colour, r) {
      c.fillStyle = colour;
      c.beginPath();
      c.arc(...xy2(p), r, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#eaf5ef";
    c.fillRect(0, 0, w, h);
    for (const p of data.places.filter((p2) => p2.kind === "building")) {
      c.beginPath();
      p.pts.forEach((pt2) => c.lineTo(...xy2(pt2)));
      c.fillStyle = "#c0d6d6";
      c.fill();
    }
    for (const path of data.lines) line(path, "#a2bcc1", 4);
    return { ...view, line, dot, c };
  }
  function junctions(data, path) {
    const connections = /* @__PURE__ */ new Map();
    for (const [a, b] of edges(data.lines)) for (const p of [a, b]) connections.set(String(p), 1 + (connections.get(String(p)) || 0));
    return path.filter((p) => connections.get(String(p)) > 2);
  }
  function routeImage(canvas, data, path, d, marks = []) {
    const { line, dot } = chart(canvas, data, path);
    line(path, "white", 12);
    line(path, "#1553ad", 7);
    for (const p of junctions(data, path)) dot(p, "#ea8e23", 5);
    for (const p of marks) dot(along(path, p), "#732da8", 6);
    dot(path[0], "#138361", 8);
    dot(path.at(-1), "#b33344", 8);
    dot(along(path, d), "white", 10);
    dot(along(path, d), "#132944", 6);
  }
  function gifRoute(data, path, speed = 1) {
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 220;
    const c = canvas.getContext("2d", { willReadFrequently: true });
    const palette = [[234, 245, 239], [192, 214, 214], [162, 188, 193], [255, 255, 255], [21, 83, 173], [234, 142, 35], [19, 131, 97], [179, 51, 68], [19, 41, 68]];
    const gif = ct(), total = length(path);
    for (let n = 0; n < 32; n++) {
      routeImage(canvas, data, path, total * n / 31);
      const image = c.getImageData(0, 0, 400, 220).data, indices = new Uint8Array(image.length / 4);
      for (let i = 0; i < indices.length; i++) {
        const r = image[i * 4], g = image[i * 4 + 1], b = image[i * 4 + 2];
        indices[i] = r > 248 ? 3 : r > 225 && g > 215 ? 0 : r > 219 && g < 195 ? 5 : r > 140 && g < 115 ? 7 : r < 75 && b > 135 ? 4 : r < 80 && g > 105 ? 6 : r < 90 ? 8 : r > 182 ? 1 : 2;
      }
      gif.writeFrame(indices, 400, 220, { palette, delay: n === 31 ? 900 : Math.round(160 / speed), repeat: 0 });
    }
    gif.finish();
    return gif.bytes();
  }
  function tripDesk(ctx) {
    const { api, $: $2, at: at2, pref, save, button: b, actions, pages, show, close, toast, download, picker } = ctx;
    const { s, state, data, name, places, esc, photoURL } = api;
    const metre = (n) => Math.round(n) + " m";
    const named = () => at2(state().from);
    const choose = (a, z, mode) => {
      close();
      s.reveal();
      api.manual(a, z, mode);
    };
    actions.round = () => {
      if (named() && at2(s.dest?.id)) choose(s.dest, named(), state().mode);
      else toast("Choose named endpoints to plan a return.");
    };
    pages.saved = ["Route collections", (c) => {
      const list = pref().trips || [];
      c.innerHTML = "<p>Named routes are recalculated when reopened. Live coordinates are never saved here.</p>" + [...new Set(list.map((r) => r.collection))].map((group) => "<h3>" + esc(group) + "</h3>" + list.map((r, i) => r.collection === group && at2(r.a) && at2(r.b) ? '<div class="quick16">' + b("loadTrip:" + i, name(at2(r.a)) + " → " + name(at2(r.b)) + " · " + r.mode) + b("removeTrip:" + i, "Remove") + "</div>" : "").join("")).join("") + b("route", "Plan a trip");
    }];
    actions.loadTrip = (i) => {
      const r = pref().trips[i];
      choose(at2(r.a), at2(r.b), r.mode);
    };
    actions.removeTrip = (i) => {
      pref().trips.splice(+i, 1);
      save();
      show("saved");
    };
    pages.route = ["Route studio", (c) => {
      const q = state(), path = s.path;
      if (!path?.length || length(path) < 1) {
        c.innerHTML = '<p>Choose two places to preview a trip.</p><div class="grid16">' + picker("a16", named()?.id || 32, "From") + picker("b16", s.dest?.id || 8, "To") + '</div><button class="solid16" id="plan16">Preview walk</button>' + b("saved", "Collections") + b("range", "Walking range");
        $2("plan16").onclick = () => {
          const a = at2($2("a16").value), z = at2($2("b16").value);
          if (a === z) return toast("Choose a different destination.");
          choose(a, z, "walk");
          show("route");
        };
        return;
      }
      const total = length(path), moves = turns(path), points = [], secs = api.minutes(path, q.index) * 60;
      let d = 0, clock, previous, playing = false;
      const photoPlaces = places.filter((p) => p.photos?.length).map((p) => ({ p, hit: snap(center(p), edges([path])) })).filter((x) => x.hit.d < 80).sort((a, b2) => a.hit.d - b2.hit.d).slice(0, 5);
      const alt = q.route.paths.length > 1 && !q.active;
      const opts = s.dest.gates || [];
      c.innerHTML = "<h3>" + esc(name(s.dest)) + " · " + metre(total) + '</h3><p>Illustrative preview · amber dots mark junctions. Approaches are estimated.</p><canvas id="play16" width="720" height="320" aria-label="Route and intersections"></canvas><div class="quick16"><button class="solid16" id="playBtn16">Play</button><select aria-label="Playback speed" id="speed16">' + [0.5, 1, 2, 4].map((k) => '<option value="' + k + '" ' + (k === (s.speed16 || 1) ? "selected" : "") + ">" + k + "×</option>").join("") + '</select><output id="clock16"></output></div><input aria-label="Preview distance" id="slider16" type="range" min="0" max="' + total + '" value="0" step="any"><div class="quick16"><button id="checkpoint16">+ Checkpoint</button><button id="gif16">Export GIF</button>' + b("range", "Walking range") + (alt ? '<button id="alt16">Switch route ↔</button>' : "") + '</div><div id="marks16"></div><div class="junction16"><canvas id="junction16" width="230" height="154"></canvas><div><small>Next junction</small><h3 id="cue16"></h3><span id="gap16"></span></div></div><h3>Turn by turn</h3><div class="steps16">' + moves.map(([m2, dir], i) => '<button data-metre="' + m2 + '">' + (i + 1) + ". " + (dir === "Road stop" ? "Approach" : dir) + " · " + metre(m2) + "</button>").join("") + '</div><h3>Along this route</h3><div class="grid16">' + photoPlaces.map(({ p, hit }) => '<button data-photo16="' + p.photos[0] + '"><img loading="lazy" class="wide16" alt="" src="' + photoURL(p.photos[0]) + '">' + esc(name(p)) + " · " + metre(hit.d) + " from path</button>").join("") + '</div><h3>Destination approaches</h3><div id="approach16"></div>' + (named() && at2(s.dest.id) ? '<label>Collection<input maxlength="36" id="collection16" value="Campus trips"></label><div class="quick16"><button id="saveTrip16">Save trip</button>' + b("saved", "Collections") + b("round", "Return journey") + "</div>" : "<p>Use named endpoints to save a trip or reverse it.</p>") + b("tool:compare", "Compare modes");
      if (!opts.length) $2("approach16").textContent = "Single mapped stop";
      opts.forEach((g, i) => {
        const item = { ...s.dest, gateIndex: i }, walk = q.origin ? journey(data, q.origin, item, q.strict, q.mode).paths[0] : null;
        const entry = document.createElement("button");
        entry.textContent = g.label + " · " + g.status + " · " + (walk ? metre(length(walk)) : "Unavailable");
        entry.disabled = !$2("gate") || !walk || q.active || g.closed === true;
        entry.onclick = () => {
          close();
          $2("gate").value = i;
          $2("gate").dispatchEvent(new Event("change"));
          show("route");
        };
        $2("approach16").append(entry);
      });
      const seek = (m2) => {
        d = Math.max(0, Math.min(total, m2));
        $2("slider16").value = d;
        const left = Math.ceil(secs * (1 - d / total)), [n, dir] = moves.find((x2) => x2[0] >= d) || moves.at(-1);
        $2("clock16").textContent = metre(total - d) + " · " + Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0") + " left";
        $2("cue16").textContent = (dir === "Road stop" ? "Approach" : dir) + " · " + metre(n - d);
        $2("gap16").textContent = s.position ? "Distance from path · " + metre(snap(s.position, edges([path])).d) : "No active position";
        routeImage($2("play16"), data, path, d, points);
        const [x, y] = along(path, n), v = chart($2("junction16"), data, [[x - 25, y - 17], [x + 25, y + 17]]);
        v.line(path, "#2655a7", 7);
        v.dot([x, y], "#ee9126", 7);
        v.dot(along(path, Math.max(n - 10, 0)), "white", 5);
      };
      seek(0);
      const pause = () => {
        playing = false;
        cancelAnimationFrame(clock);
        if ($2("playBtn16")) $2("playBtn16").textContent = "Play";
      };
      const step = (time) => {
        if (!playing || !c.isConnected) return;
        seek(d + Math.min(120, time - previous) * total / 18e3 * (s.speed16 || 1));
        previous = time;
        if (d >= total) pause();
        else clock = requestAnimationFrame(step);
      };
      $2("playBtn16").onclick = () => {
        if (playing) return pause();
        if (d >= total) d = 0;
        playing = true;
        previous = performance.now();
        $2("playBtn16").textContent = "Pause";
        clock = requestAnimationFrame(step);
      };
      $2("speed16").onchange = (e) => {
        pref().speed = s.speed16 = +e.target.value;
        save();
      };
      $2("slider16").oninput = (e) => {
        pause();
        seek(+e.target.value);
      };
      $2("checkpoint16").onclick = () => {
        points.push(d);
        $2("marks16").insertAdjacentHTML("beforeend", '<button data-metre="' + d + '">◆ ' + metre(d) + "</button>");
        seek(d);
      };
      c.onclick = (e) => {
        const el = e.target.closest("button");
        if (el?.dataset.metre) {
          pause();
          seek(+el.dataset.metre);
        }
        if (el?.dataset.photo16) {
          $2("viewer").querySelector("img").src = photoURL(+el.dataset.photo16);
          $2("viewer").querySelector("p").textContent = el.textContent;
          $2("viewer").showModal();
        }
      };
      $2("gif16").onclick = () => {
        pause();
        download("SIET-route.gif", gifRoute(data, path, s.speed16), "image/gif");
      };
      if (alt) {
        $2("alt16").onclick = () => {
          api.pickPath((q.index + 1) % q.route.paths.length);
          show("route");
        };
        let x;
        const canvas = $2("play16");
        canvas.onpointerdown = (e) => {
          x = e.clientX;
          canvas.setPointerCapture(e.pointerId);
        };
        canvas.onpointerup = (e) => {
          if (Math.abs(x - e.clientX) > 55) $2("alt16").click();
        };
      }
      if ($2("saveTrip16")) $2("saveTrip16").onclick = () => {
        var _a;
        const list = (_a = pref()).trips ?? (_a.trips = []);
        list.push({ a: named().id, b: s.dest.id, mode: q.mode, collection: $2("collection16").value.trim() || "Campus trips" });
        save();
        show("saved");
      };
      return pause;
    }];
    pages.range = ["Walking range", (c) => {
      c.innerHTML = '<div class="grid16">' + picker("base16", named()?.id || 32, "Starting place") + '<label>Walking limit <output id="limitOut"></output><input type="range" min="100" max="900" step="50" id="limit16" value="350"></label></div><canvas id="reach16" width="720" height="408"></canvas><p>Circle = straight-line radius. Green stops are within walking distance along mapped paths. Amber stops take a longer walk.</p><div id="near16"></div>';
      let rows, origin;
      const draw = () => {
        const limit = +$2("limit16").value;
        $2("limitOut").textContent = metre(limit);
        const v = chart($2("reach16"), data), c2 = v.c;
        c2.strokeStyle = "#2267a1";
        c2.setLineDash([6, 4]);
        c2.beginPath();
        c2.arc(...v.xy(ctx.point(origin)), limit * v.scale, 0, Math.PI * 2);
        c2.stroke();
        c2.setLineDash([]);
        for (const { p, d } of rows) {
          const [x, y] = v.xy(ctx.point(p)), rgb = d <= limit ? "0,133,94" : "219,112,18";
          const g = c2.createRadialGradient(x, y, 1, x, y, 31);
          g.addColorStop(0, "rgba(" + rgb + ",.54)");
          g.addColorStop(1, "rgba(" + rgb + ",0)");
          c2.fillStyle = g;
          c2.fillRect(x - 31, y - 31, 62, 62);
          v.dot(ctx.point(p), d <= limit ? "#00674e" : "#ce6914", 5);
        }
        v.dot(ctx.point(origin), "#244599", 9);
        $2("near16").innerHTML = rows.filter((x) => x.d <= limit).map(({ p, d }) => b("walk16:" + p.id, name(p) + " · " + metre(d))).join("") || "No destinations within this distance.";
      };
      const compute = () => {
        origin = at2($2("base16").value);
        rows = places.filter((p) => p !== origin).map((p) => {
          const route = api.runTrip(origin, p).paths[0];
          return { p, d: route ? length(route) : Infinity };
        }).sort((a, b2) => a.d - b2.d);
        draw();
      };
      $2("base16").onchange = compute;
      $2("limit16").oninput = draw;
      compute();
      actions.walk16 = (id) => choose(origin, at2(id), "walk");
    }];
  }

  // frontend/dashboard/home17.mjs
  function home17({ api, at: at2, $: $2, actions, pages, options, save, user, guest, button: b, show, close, enter, sel, picker, run, modules, key: key2 }) {
    const { s, name, places, data, esc, photoURL } = api;
    const home = $2("campusHome"), hero = $2("heroPhoto"), box = document.createElement("section");
    box.id = "launch17";
    pages.personal = ["My campus", (c) => {
      c.append(box);
      box.insertAdjacentHTML("afterend", '<div id="homeDiscover"></div>');
      render();
      s.refreshShortcuts();
      return () => box.remove();
    }];
    $2("otherMenu").insertAdjacentHTML("afterbegin", b("personal", "My campus"));
    const heroSource = hero.src;
    const modes = { student: ["student", "floors17", "trip", "saved"], visitor: ["journeys17", "doors17", "guide", "signals17"], parent: ["doors17", "hostel", "near", "site"] };
    const shortcuts = new Map([...modules, ["student", "My day"], ["floors17", "Floor workshop"], ["trip", "Plan stops"], ["saved", "My collections"], ["guide", "Campus tour"], ["near", "Nearby"], ["hostel", "Hostels"], ["site", "Campus services"], ["cinema", "3D showcase"], ["gps", "GPS assistant"]]);
    const action = (k) => modules.some(([id]) => id === k) || ["saved", "cinema", "gps"].includes(k) ? k : "tool:" + k;
    const parts = { quick: "Quick actions", day: "Campus photo of the day", map: "Campus preview", recent: "Continue exploring" };
    const order = () => options().order || ["quick", "recent", "map", "day"];
    const role = () => options().role || "visitor";
    const pins = () => options().shortcuts?.[role()] || modes[role()];
    const updated = () => {
      save();
      render();
    };
    const rows = (a) => a.map((id) => b(action(id), shortcuts.get(id))).join("");
    function render() {
      const o = options(), last = user().history.map(at2).find(Boolean);
      if (!box.isConnected) return;
      box.dataset.layout = o.layout || "compact";
      box.innerHTML = '<div class="row17">' + b("studio17", "Map tools", "primary16") + b("custom17", "Personalise") + b("learn17", "Show me around") + b("storage17", "Offline & recovery") + '</div><div id="widgets17"></div>';
      const w = $2("widgets17");
      for (const id of order()) {
        if ((o.off || []).includes(id) || id === "recent" && !last && !s.resume17?.()) continue;
        const item = document.createElement("article");
        item.dataset.widget = id;
        item.innerHTML = '<div class="row17"><strong>' + parts[id] + '</strong><span draggable="true" aria-hidden="true" title="Drag to reorder">⠿</span></div>';
        if (id === "quick") item.innerHTML += '<div class="row17">' + sel("role17", [["student", "Student"], ["visitor", "Visitor"], ["parent", "Parent"]], role(), "") + rows(pins()) + "</div>";
        if (id === "recent") item.innerHTML += '<div class="row17">' + (s.resume17?.() ? b("resume17", "Resume unfinished trip") : "") + (last ? b("go:" + last.id, name(last)) : "") + "</div>";
        if (id === "map") item.innerHTML += '<div class="row17">' + picker("quickPlace17", last?.id || 8, "") + b("quick17", "Directions") + b("split17", o.split ? "Hide map" : "Show map") + "</div>" + (o.split ? '<div class="grid16"><canvas id="mapPreview17" width="680" height="355" tabindex="0" aria-label="Map preview. Use the place selector to choose a place."></canvas><div id="previewInfo17"></div></div>' : "");
        if (id === "day") {
          const pool = places.filter((p) => p.photos?.length);
          if (!pool.length) continue;
          const photo = pool[Math.floor(Date.now() / 864e5) % pool.length];
          item.innerHTML += '<button class="daily17" data-a16="go:' + photo.id + '"><img loading="lazy" src="' + photoURL(photo.photos[0]) + '" alt="">' + esc(name(photo)) + " ↗</button>";
        }
        w.append(item);
        item.ondragstart = (e) => {
          e.dataTransfer.setData("application/x-widget", id);
        };
        item.ondragover = (e) => {
          if (e.dataTransfer.types.includes("application/x-widget")) e.preventDefault();
        };
        item.ondrop = (e) => {
          e.preventDefault();
          const src = e.dataTransfer.getData("application/x-widget");
          if (order().includes(src)) move(src, order().indexOf(id));
        };
      }
      if ($2("role17")) {
        $2("role17").setAttribute("aria-label", "Dashboard mode");
        $2("role17").onchange = (e) => {
          o.role = e.target.value;
          updated();
        };
      }
      if ($2("quickPlace17")) {
        const select = $2("quickPlace17");
        select.setAttribute("aria-label", "Quick destination");
        select.onchange = () => {
          const canvas = $2("mapPreview17");
          if (!canvas) return;
          const p = at2(select.value), v = chart(canvas, data);
          places.forEach((x) => v.dot(center(x), "#166861", 4));
          v.dot(center(p), "#c23f26", 10);
          canvas.onclick = (e) => {
            const q = v.world([e.offsetX * canvas.width / canvas.clientWidth, e.offsetY * canvas.height / canvas.clientHeight]);
            select.value = places.slice().sort((a, b2) => dist(q, center(a)) - dist(q, center(b2)))[0].id;
            select.onchange();
          };
          $2("previewInfo17").innerHTML = "<h3>" + esc(name(p)) + "</h3><p>" + esc(p.description || p.kind) + "</p>" + b("go:" + p.id, "Explore") + b("doors17:" + p.id, "Compare gates");
        };
        select.onchange();
      }
    }
    function move(src, i) {
      const a = order().slice();
      a.splice(a.indexOf(src), 1);
      a.splice(Math.max(0, Math.min(i, a.length)), 0, src);
      options().order = a;
      updated();
    }
    actions.quick17 = () => run("go:" + $2("quickPlace17").value);
    actions.split17 = () => {
      options().split = !options().split;
      updated();
    };
    const hotspot = document.createElement("button");
    hotspot.id = "hot17";
    hotspot.type = "button";
    hotspot.setAttribute("aria-label", "Explore the place in this photograph");
    hotspot.textContent = "＋";
    hero.after(hotspot);
    const currentPhoto = () => hero.src === heroSource ? at2(8) : places.find((p) => p.photos?.some((n) => photoURL(n) === hero.src));
    const pin = () => hotspot.hidden = !currentPhoto() || !$2("fly17").hidden;
    const mediaObserver = new MutationObserver(pin);
    mediaObserver.observe(hero, { attributes: true, attributeFilter: ["src"] });
    mediaObserver.observe($2("fly17"), { attributes: true, attributeFilter: ["hidden"] });
    hotspot.onclick = () => {
      const p = currentPhoto();
      if (p) show("pin16", p);
    };
    for (const card of home.querySelectorAll("[data-school]")) {
      const group = card.querySelector("b").textContent;
      const p = places.find((p2) => p2.name === group && p2.photos?.length);
      if (!p) continue;
      const preview = () => card.style.setProperty("--photo17", 'url("' + photoURL(p.photos[0]) + '")');
      if (!api.pack?.scene) preview();
      else for (const type of ["pointerenter", "focus"]) card.addEventListener(type, preview, { once: true });
    }
    pages.custom17 = ["Personalise dashboard", (c) => {
      const o = options();
      let intro = {};
      try {
        intro = JSON.parse(localStorage.getItem("atlas.welcome17")) || {};
      } catch {
      }
      c.innerHTML = '<div class="grid16">' + sel("layout17", [["compact", "Compact"], ["tiles", "Two columns"], ["focus", "Focus"]], o.layout || "compact", "Layout") + sel("mode17", [["visitor", "Visitor"], ["parent", "Parent"], ["student", "Student"]], role(), "Mode") + sel("skin17", [["lagoon", "Lagoon"], ["dawn", "Sunrise"], ["night", "Midnight"]], intro.skin, "Welcome theme") + sel("time17", [0, 3, 5, 10, 15, 20].map((n) => [n, n ? n + " seconds" : "Skip welcome"]), intro.seconds ?? 10, "Welcome duration") + "</div><h3>Widgets</h3>" + order().map((id, i) => '<div class="row17"><label><input data-item17="' + id + '" type="checkbox" ' + ((o.off || []).includes(id) ? "" : "checked") + "> " + parts[id] + "</label>" + b("move17:" + id + "-u", "↑") + b("move17:" + id + "-d", "↓") + "</div>").join("") + '<h3>Quick actions</h3><div class="tiles16" id="actions17"></div><div class="row17"><button class="solid16" id="save17">Save changes</button>' + b("custom", "Name & cards") + b("introPreview17", "Preview welcome") + "</div>";
      $2("mode17").onchange = () => {
        const k = $2("mode17").value, chosen = o.shortcuts?.[k] || modes[k];
        $2("actions17").innerHTML = [...shortcuts].map(([id, title]) => '<label><input type="checkbox" data-short17="' + id + '" ' + (chosen.includes(id) ? "checked" : "") + "> " + title + "</label>").join("");
      };
      $2("mode17").onchange();
      const commit = () => {
        o.layout = $2("layout17").value;
        o.role = $2("mode17").value;
        o.off = [...c.querySelectorAll("[data-item17]:not(:checked)")].map((el) => el.dataset.item17);
        o.shortcuts ?? (o.shortcuts = {});
        o.shortcuts[o.role] = [...c.querySelectorAll("[data-short17]:checked")].map((el) => el.dataset.short17);
        if (!guest()) try {
          localStorage.setItem("atlas.welcome17", JSON.stringify({ seconds: +$2("time17").value, skin: $2("skin17").value }));
        } catch {
        }
        updated();
      };
      actions.move17 = (value) => {
        commit();
        const [id, dir] = value.split("-");
        move(id, order().indexOf(id) + (dir === "u" ? -1 : 1));
        show("custom17");
      };
      actions.introPreview17 = () => {
        const splash = $2("splash13"), duration = +$2("time17").value;
        if (!duration) return;
        const preview = splash.cloneNode(true);
        preview.hidden = false;
        preview.dataset.skin = $2("skin17").value;
        preview.style.setProperty("--wait17", duration + "s");
        for (const el of preview.querySelectorAll("[id]")) el.removeAttribute("id");
        preview.removeAttribute("id");
        preview.className = "welcome17";
        c.append(preview);
        const end = () => preview.remove();
        preview.querySelector("button").onclick = end;
        preview.querySelector("span").textContent = "Preview";
        setTimeout(end, duration * 1e3);
      };
      $2("save17").onclick = () => {
        commit();
        show("personal");
      };
    }];
    let guide;
    actions.learn17 = () => {
      close();
      if (home.hidden) {
        const back = new MutationObserver(() => {
          if (home.hidden) return;
          back.disconnect();
          actions.learn17();
        });
        back.observe(home, { attributes: true, attributeFilter: ["hidden"] });
        $2("homeButton").click();
        return;
      }
      guide?.();
      const tips = [[".search16", "Search places, tools and institution websites."], ["#hot17", "Open the place shown in the photograph."], ["#homeControls", "Choose your language or personalise the homepage."], ["#schools", "Building guides are in preparation. Use Explore campus for outdoor routes."], ["#exploreCampus", "Choose your start and destination here."]];
      let i = 0, active;
      const card = document.createElement("div");
      card.id = "coach17";
      home.append(card);
      const escKey = (e) => {
        if (e.key === "Escape") guide();
      };
      guide = () => {
        active?.classList.remove("ring17");
        card.remove();
        document.removeEventListener("keydown", escKey);
        guide = null;
      };
      document.addEventListener("keydown", escKey);
      function advance() {
        active?.classList.remove("ring17");
        if (i >= tips.length) return guide();
        const [selector, text] = tips[i++];
        active = home.querySelector(selector);
        if (!active?.offsetWidth) return advance();
        active.classList.add("ring17");
        active.scrollIntoView({ block: "center" });
        card.innerHTML = "<strong>" + i + " / 5</strong> " + text + "<div><button>Next</button><button>End tour</button></div>";
        card.querySelector("button").onclick = advance;
        card.querySelector("button:last-child").onclick = guide;
        card.querySelector("button").focus({ preventScroll: true });
      }
      advance();
    };
    s.refresh17 = render;
    new MutationObserver(() => {
      if (home.hidden) guide?.();
      else render();
    }).observe(home, { attributes: true, attributeFilter: ["hidden"] });
    render();
  }

  // explore-campus/navigation/journeys17.mjs
  function shortestTour(matrix) {
    const n = matrix.length;
    if (n > 9 || n < 2) return [];
    const memo = /* @__PURE__ */ new Map();
    function visit(i, mask) {
      if (!mask) return { cost: matrix[i][0], order: [0] };
      const key2 = mask * n + i;
      if (memo.has(key2)) return memo.get(key2);
      let best = { cost: Infinity, order: [] };
      for (let j = 1; j < n; j++) if (mask & 1 << j) {
        const rest = visit(j, mask ^ 1 << j), cost = matrix[i][j] + rest.cost;
        if (cost < best.cost) best = { cost, order: [j, ...rest.order] };
      }
      memo.set(key2, best);
      return best;
    }
    const result = visit(0, (1 << n) - 2);
    return Number.isFinite(result.cost) ? [0, ...result.order] : [];
  }
  var m = (d) => Number.isFinite(d) ? Math.round(d) + " m" : "Unavailable";
  function overlap(path, other) {
    const seg = edges([other]), delta = [];
    let common = 0;
    for (const [a, b] of edges([path])) {
      const count = Math.ceil(dist(a, b) / 2);
      for (let i = 0; i < count; i++) {
        const pt2 = (t) => a.map((v, k) => v + (b[k] - v) * t / count);
        if (snap(pt2(i + 0.5), seg).d < 0.4) common += dist(a, b) / count;
        else delta.push([pt2(i), pt2(i + 1)]);
      }
    }
    return { common, delta };
  }
  function walkPlan(data, from, to, strict, style = "short", via = null) {
    const marks = data.places.filter((p) => p.photos?.length && !p.restricted).map(center);
    const paved = (p, k) => data.surfaces[k].some(([outline, ...holes]) => inside(p, outline) && !holes.some((h) => inside(p, h)));
    const costs = /* @__PURE__ */ new Map();
    const weight = (a, b) => {
      const d = dist(a, b);
      if (style === "short" || !d) return d;
      const key2 = a + "|" + b;
      if (costs.has(key2)) return costs.get(key2);
      const p = a.map((v, i) => (v + b[i]) / 2);
      let cost = d;
      if (style === "wide") {
        const r = [(b[1] - a[1]) / d, (a[0] - b[0]) / d];
        let width = 0;
        for (const side of [-1, 1]) for (let i = 0.5; i <= 8; i += 0.5) {
          const q = p.map((v, j) => v + r[j] * i * side);
          if (!paved(q, "road") && !paved(q, "paths")) break;
          width += 0.5;
        }
        cost *= 1 + 6 / (1 + width);
      } else if (style === "quiet") {
        const road = paved(p, "road");
        cost += road ? d * 0.45 : 0;
        if (paved(a, "road") !== paved(b, "road")) cost += 50;
      } else if (style === "landmarks") cost *= 1 + Math.min(1, Math.min(...marks.map((q) => dist(q, p))) / 65);
      costs.set(key2, cost);
      return cost;
    };
    const leg = (a, b) => routes(data, a, b, strict, "walk", weight).paths;
    if (!via) return leg(from, to);
    const one = leg(from, via)[0], two = leg(via, to)[0];
    return one && two ? [[...one.slice(0, -1), ...two]] : [];
  }
  function journeys17(ctx) {
    const { api, $: $2, at: at2, button: b, picker, sel, close, show, pages, options, save, user, shareText } = ctx;
    const { data, s, places, name, esc, state, photoURL } = api;
    const gates = places.filter((p) => p.kind === "gate");
    const label = (p) => esc(name(p));
    const go = (a2, z2) => {
      close();
      api.manual(a2, z2, "walk");
    };
    const point = (p) => center(p);
    let list = [32, 8], a = 32, z = 8, style = "short", via = null, goal = 1e3;
    const path = (a2, b2) => api.runTrip(a2, b2).paths[0];
    const distance = (a2, b2) => {
      const p = path(a2, b2);
      return p ? length(p) : Infinity;
    };
    function shareable() {
      return "https://gnanun.github.io/siet-campus-atlas/#walk17=" + list.join(",");
    }
    pages.journeys17 = ["Build a walk", (c) => {
      const stops = list.map(at2);
      const paths = stops.slice(1).map((p, i) => path(stops[i], p));
      const total = paths.every(Boolean) ? paths.reduce((n, p) => n + length(p), 0) : Infinity;
      const checked = options().walk17?.[list.join(",")] || [];
      c.innerHTML = '<div class="row17">' + b("compare17", "Route preferences") + b("doors17", "Gate finder") + b("tool:drive", "Parking") + '</div><div class="grid16"><section><h3>Walking itinerary</h3>' + stops.map((p, i) => '<div class="row17"><input type="checkbox" aria-label="Reached ' + label(p) + '" data-stop17="' + i + '" ' + (checked.includes(i) ? "checked" : "") + "><b>" + label(p) + "</b>" + (i ? '<button data-leg17="' + i + '" ' + (!paths[i - 1] ? "disabled" : "") + ">" + m(paths[i - 1] ? length(paths[i - 1]) : Infinity) + " ↗</button>" : "") + '<button aria-label="Remove stop" data-drop17="' + i + '">×</button></div>').join("") + picker("add17", 3, "Destination") + '<div class="row17"><button id="append17">Add stop</button><button id="loop17">Optimise round trip</button><button id="car17">Return to parking</button></div><p id="notice17" role="status"></p></section><section><canvas id="itinerary17" width="700" height="410"></canvas><p><b>' + m(total) + "</b> · " + (Number.isFinite(total) ? Math.ceil(total / 75) + " min at 75 m/min" : "Check closed paths") + '</p><label>Walking challenge (metres)<input type="number" min="100" max="5000" step="100" id="goal17" value="' + goal + '"></label><label>Time budget (minutes)<input type="number" id="budget17" min="1" max="120" value="20"></label><div class="row17"><button id="generate17">Find loop near goal</button><button id="timed17">Fit time budget</button></div><progress max="' + goal + '" value="' + Math.min(goal, paths.reduce((n, p, i) => n + (p && checked.includes(i + 1) ? length(p) : 0), 0)) + '"></progress><p>Tick stops to track your challenge. The time estimate excludes breaks.</p></section></div>' + (list.length > 1 ? '<label>Share named stops<input id="url17" readonly value="' + esc(shareable()) + '"></label><button id="share17">Share itinerary</button>' : "");
      const v = chart($2("itinerary17"), data);
      paths.forEach((p, i) => {
        if (p) v.line(p, ["#156bc4", "#008061", "#8546ad"][i % 3], 6);
      });
      stops.forEach((p) => v.dot(point(p), "#0a3d50", 8));
      const note = (t) => $2("notice17").textContent = t;
      const refresh = () => show("journeys17");
      if ($2("share17")) $2("share17").onclick = () => shareText(shareable()).catch(() => $2("url17").select());
      c.onchange = (e) => {
        var _a;
        if (e.target.id === "goal17") {
          goal = Math.max(100, Math.min(5e3, +e.target.value));
          e.target.value = goal;
          c.querySelector("progress").max = goal;
        }
        if (e.target.dataset.stop17 != null) {
          const i = +e.target.dataset.stop17;
          ((_a = options()).walk17 ?? (_a.walk17 = {}))[list.join(",")] = checked.includes(i) ? checked.filter((j) => j !== i) : [...checked, i];
          save();
          refresh();
        }
      };
      c.onclick = (e) => {
        const { leg17, drop17 } = e.target.dataset;
        if (drop17 != null && list.length > 1) {
          list.splice(+drop17, 1);
          refresh();
        }
        if (leg17) go(stops[leg17 - 1], stops[leg17]);
      };
      $2("append17").onclick = () => {
        const p = +$2("add17").value;
        if (list.length >= 10 || p === list.at(-1)) return note("Choose a different stop. Maximum 10 entries.");
        list.push(p);
        refresh();
      };
      $2("car17").onclick = () => {
        if (user().pin?.xy) {
          const pin = user().pin.xy;
          if (snap(pin, available(data, "walk", state().strict)).d > 20 || !path(stops.at(-1), pin)) return note("Parking pin has no connected path. Choose campus parking instead.");
          close();
          api.startAt(stops.at(-1));
          api.pinAt(pin);
          return;
        }
        if (list.at(-1) !== 4 && list.length < 10) {
          list.push(4);
          refresh();
        } else note("Use up to 10 stops, ending at Parking.");
      };
      $2("loop17").onclick = () => {
        const ids = [...new Set(list)];
        if (ids.length < 2 || ids.length > 9) return note("Pick two to nine unique stops.");
        const order = shortestTour(ids.map((x) => ids.map((y) => x === y ? 0 : distance(at2(x), at2(y)))));
        if (!order.length) return note("No connected loop.");
        list = order.map((i) => ids[i]);
        refresh();
      };
      async function generate(time) {
        const limit = time ? Math.min(120, +$2("budget17").value) * 75 : goal;
        if (limit < 75) return note("Enter a positive time budget.");
        const start2 = stops[0], others = places.filter((p) => p !== start2);
        let best, score = Infinity;
        $2("generate17").disabled = $2("timed17").disabled = true;
        const costs = /* @__PURE__ */ new Map();
        const d = (p, q) => {
          const k = p.id + "-" + q.id;
          if (!costs.has(k)) costs.set(k, distance(p, q));
          return costs.get(k);
        };
        for (let i = 0; i < others.length; i++) {
          note("Checking walking loops… " + (i + 1) + " / " + others.length);
          await new Promise((r) => {
            setTimeout(r, 0);
          });
          if (!c.isConnected || !ctx.dlg.open) return;
          const p = others[i];
          const candidates2 = others.filter((x) => x !== p).sort((x, y) => Math.abs(dist(center(start2), center(x)) + dist(center(p), center(x)) + d(start2, p) - limit) - Math.abs(dist(center(start2), center(y)) + dist(center(p), center(y)) + d(start2, p) - limit)).slice(0, 4);
          for (const q of candidates2) {
            const cost = d(start2, p) + d(p, q) + d(q, start2);
            if (!Number.isFinite(cost) || time && cost > limit) continue;
            const diff = Math.abs(cost - limit);
            if (diff < score) {
              score = diff;
              best = [start2.id, p.id, q.id, start2.id];
            }
          }
        }
        if (best) {
          list = best;
          refresh();
        } else {
          note("No matching loop. Try a larger budget.");
          $2("generate17").disabled = $2("timed17").disabled = false;
        }
      }
      $2("generate17").onclick = () => generate(false);
      $2("timed17").onclick = () => generate(true);
    }];
    const readLink = () => {
      const ids = new URLSearchParams(location.hash.slice(1)).get("walk17");
      if (!ids || !/^\d{1,2}(,\d{1,2}){1,9}$/.test(ids)) return;
      const next = ids.split(",").map(Number);
      if (next.every((id) => at2(id))) {
        list = next;
        show("journeys17");
      }
    };
    addEventListener("hashchange", readLink);
    queueMicrotask(readLink);
    pages.doors17 = ["Doors & gates", (c, id) => {
      c.innerHTML = '<div class="grid16">' + picker("doorA17", a, "From") + picker("doorB17", at2(id)?.id || z, "Destination") + '</div><section id="matrix17"></section>';
      function render() {
        const x = at2($2("doorA17").value), y = at2($2("doorB17").value);
        const entrances = (p) => p.gates?.length ? p.gates.map((g, i) => ({ ...p, gateIndex: i, title: g.label })) : [{ ...p, title: name(p) }];
        const nearest = gates.map((g) => [g, distance(g, y)]).sort((l, r) => l[1] - r[1]);
        const u = entrances(x), v = entrances(y);
        $2("matrix17").innerHTML = "<h3>Nearest campus entrance by walking distance</h3>" + nearest.map(([p, d], i) => '<button data-entry17="' + p.id + '" ' + (!Number.isFinite(d) ? "disabled" : "") + ' class="' + (i === 0 ? "solid16" : "") + '">' + label(p) + " · " + m(d) + "</button>").join("") + '<h3>Door-to-door walking distance</h3><div class="scroll17"><table><tr><th>From / To</th>' + v.map((p) => "<th>" + esc(p.title) + "</th>").join("") + "</tr>" + u.map((p, i) => "<tr><th>" + esc(p.title) + "</th>" + v.map((q, j) => "<td>" + m(distance(p, q)) + "</td>").join("") + "</tr>").join("") + "</table></div><p>Estimated approaches. Check signs on arrival.</p>" + (y.photos?.length ? '<img class="wide16" alt="' + label(y) + '" src="' + photoURL(y.photos[0]) + '">' : "") + b("cinema:" + y.id, "Inspect arrival in 3D");
        $2("matrix17").onclick = (e) => {
          if (e.target.dataset.entry17) go(at2(e.target.dataset.entry17), y);
        };
      }
      c.onchange = render;
      render();
    }];
    pages.compare17 = ["Compare paths", (c) => {
      c.innerHTML = '<div class="grid16">' + picker("from17", a, "Start") + picker("to17", z, "Destination") + "</div>" + sel("weight17", [["short", "Shortest walk"], ["wide", "Prefer wider surfaces"], ["quiet", "Fewer road transitions"], ["landmarks", "More landmarks"]], style, "Walking preference") + '<p>Width and road crossings are estimated from the map. Drag on the map or select a via point.</p><canvas id="paths17" width="820" height="410"></canvas><div class="row17"><button id="via17">Remove via</button><button id="ruler17">Measure</button><output id="readout17"></output></div><div id="details17"></div>';
      const canvas = $2("paths17");
      let view, ruler = false, measure = [], frame2, record = [];
      const world = (e) => view.world([e.offsetX * canvas.width / canvas.clientWidth, e.offsetY * canvas.height / canvas.clientHeight]);
      function pointer(e) {
        const p = world(e);
        if (ruler) {
          if (measure.length === 2) {
            measure = [];
            render();
          }
          measure.push(p);
          view.dot(p, "#172941", 8);
          if (measure.length === 2) {
            view.line(measure, "#24384a", 3);
            $2("readout17").textContent = m(dist(...measure)) + " straight line";
          }
          return;
        }
        const hit = snap(p, available(data, "walk", state().strict));
        if (!hit.point || hit.d > 20 || !clearLine(p, hit.point, data)) {
          $2("readout17").textContent = "Choose a path within 20 m.";
          return;
        }
        via = hit.point;
        render();
      }
      canvas.onpointerdown = (e) => {
        if (e.isTrusted) canvas.setPointerCapture(e.pointerId);
      };
      canvas.onpointerup = pointer;
      $2("ruler17").onclick = () => {
        ruler = !ruler;
        $2("ruler17").textContent = ruler ? "Done measuring" : "Measure";
        measure = [];
        render();
      };
      $2("via17").onclick = () => {
        via = null;
        render();
      };
      function render() {
        cancelAnimationFrame(frame2);
        a = +$2("from17").value;
        z = +$2("to17").value;
        style = $2("weight17").value;
        const from = at2(a), to = at2(z), path2 = walkPlan(data, from, to, state().strict, style, via)[0];
        const fallback = api.runTrip(from, to).paths;
        view = chart(canvas, data);
        const out = $2("details17");
        $2("readout17").textContent = ruler ? "Choose two points" : via ? "Via point set" : "";
        if (!path2 || length(path2) < 1) {
          out.textContent = "Choose two different, connected places.";
          return;
        }
        const alt = fallback.find((x) => overlap(path2, x).delta.length), ratio = alt ? overlap(path2, alt) : null;
        const total = length(path2), steps = turns(path2);
        const draw = (d = 0) => {
          view = chart(canvas, data);
          if (alt) view.line(alt, "#df8a15", 8);
          view.line(path2, "#1164ae", 6);
          if (alt) for (const line of overlap(alt, path2).delta) view.line(line, "#c55c00", 5);
          if (via) view.dot(via, "#8129ac", 9);
          view.dot(path2.at(-1), "#a02733", 9);
          view.dot(along(path2, d), "#0e463c", 10);
        };
        draw();
        const cues = steps.map(([d, dir], i) => {
          const x = along(path2, d);
          const p = places.slice().sort((l, r) => dist(point(l), x) - dist(point(r), x))[0];
          return "<li>" + m(d) + " · " + (i === steps.length - 1 ? "Arrive at " + label(to) : dir + " near " + label(p)) + "</li>";
        });
        out.innerHTML = '<div class="metrics16"><div>Walk<b>' + m(total) + "</b></div><div>Turns<b>" + (steps.length - 1) + "</b></div><div>Shared path<b>" + (alt ? Math.round(100 * ratio.common / total) + "%" : "Only route") + '</b></div></div><p>Blue · chosen walk / orange · alternate sections</p><label>Turns per 100 m <meter min="0" max="5" value="' + (steps.length - 1) * 100 / total + '"></meter></label><ol>' + cues.join("") + '</ol><div class="row17"><button class="solid16" id="take17">Preview this walk</button><button id="record17">Record playback</button><button disabled id="replay17">Replay</button>' + b("doors17:" + to.id, "Arrival preview") + '</div><output id="playState17"></output>';
        $2("take17").onclick = () => {
          const chosen = via?.slice(), preference = style;
          s.preference17 = (x, y, strict) => walkPlan(data, x, y, strict, preference, chosen)[0];
          go(from, to);
          s.preference17 = null;
        };
        record = [];
        function play(replay) {
          cancelAnimationFrame(frame2);
          if (!replay) record = [];
          const t = performance.now();
          let previous = -100;
          function tick(now) {
            if (!c.isConnected || !ctx.dlg.open) return;
            const elapsed = now - t;
            if (elapsed - previous >= 80 || elapsed >= 7e3) {
              previous = elapsed;
              const d = replay ? (record.find((r) => r.t >= elapsed) || record.at(-1)).d : Math.min(total, total * elapsed / 7e3);
              if (!replay) record.push({ t: elapsed, d });
              draw(d);
              $2("playState17").textContent = m(d) + " / " + m(total);
            }
            if (elapsed < 7e3) frame2 = requestAnimationFrame(tick);
            else $2("replay17").disabled = false;
          }
          frame2 = requestAnimationFrame(tick);
        }
        $2("record17").onclick = () => play(false);
        $2("replay17").onclick = () => play(true);
      }
      c.onchange = () => {
        via = null;
        render();
      };
      render();
      return () => cancelAnimationFrame(frame2);
    }];
  }

  // explore-campus/navigation/signals17.mjs
  function report17(rows, threshold = 20) {
    const n = rows.length;
    if (!n) return { count: 0 };
    const avg = (key2) => rows.reduce((v, r) => v + r[key2], 0) / n;
    const radius = avg("accuracy");
    const jitter = rows.slice(1).map((r, i) => dist(r.pt, rows[i].pt));
    return { count: n, average: Math.round(radius), maximum: Math.max(...rows.map((r) => r.accuracy)), weak: rows.filter((r) => r.accuracy > threshold).length, meanStep: Math.round(jitter.reduce((a, b) => a + b, 0) / Math.max(1, n - 1) * 10) / 10, adjustment: Math.round(10 * avg("shift")) / 10, offPath: rows.filter((r) => r.offset != null && r.offset > Math.max(10, r.accuracy)).length };
  }
  function signals17({ api, $: $2, at: at2, options, actions, button: b, pages, picker, show, close, save, sel, toast, download }) {
    const { s, state, data } = api;
    let rows = [], redraw, lastAlert = 0, lastAsk = 0, returnToCar = false;
    const warning = () => options().warning || 20;
    const reset = () => {
      rows = [];
      lastAlert = lastAsk = 0;
      returnToCar = false;
      redraw?.();
    };
    s.cancel17 = reset;
    s.issue17 = () => redraw?.();
    s.adapt17 = !!options().adaptive;
    s.sample17 = (p, accuracy, ts) => {
      const raw = s.raw16 || p, offset = s.path?.length > 1 ? snap(p, edges([s.path])).d : null;
      rows.push({ pt: p, raw, accuracy, ts, offset, shift: dist(p, raw) });
      if (rows.length > 180) rows.shift();
      if (accuracy > warning() && Date.now() - lastAlert > 3e4 && options().warn !== false) {
        lastAlert = Date.now();
        toast("Location ±" + Math.ceil(accuracy) + " m · check your position outdoors");
      }
      if (s.adapt17 && accuracy > warning() && !s.eco && state().watch != null && Date.now() - lastAsk > 3e4) {
        lastAsk = Date.now();
        s.request17?.();
      }
      redraw?.();
    };
    s.return17 = (dest) => {
      if (options().returnCar && dest?.id !== 4 && dest?.id > 0) {
        returnToCar = true;
        setTimeout(() => {
          if (returnToCar && s.dest === dest && !state().active && !document.querySelector("dialog[open]")) show("parking17", dest.id);
        }, 3800);
      }
    };
    pages.parking17 = ["Walk back to parking", (c, id) => {
      c.innerHTML = "<p>Plan a return walk from " + api.esc(api.name(at2(id))) + "?</p>" + b("parkingGo17:" + id, userPin() ? "Use my parked pin" : "Campus parking", "solid16") + b("close", "Stay here");
    }];
    function userPin() {
      return s.parkedPin17?.();
    }
    actions.parkingGo17 = (id) => {
      close();
      returnToCar = false;
      const pt2 = userPin();
      if (pt2) {
        api.startAt(at2(id));
        api.pinAt(pt2);
      } else api.manual(at2(id), at2(4));
    };
    actions.origin17 = (id) => {
      const dest = s.dest;
      close();
      if (!id) api.locate();
      else if (dest) api.manual(at2(id), dest, state().mode);
      else api.startAt(at2(id));
    };
    pages.signals17 = ["GPS coach", (c) => {
      const o = options();
      c.innerHTML = '<div class="grid16"><section><h3>Navigation readiness</h3><div id="readiness17"></div><p id="advice17"></p>' + b("origin17", "Use GPS", "solid16") + b("gps", "GPS assistant") + "<h3>Correct start by landmark</h3>" + picker("landmark17", 8, "I am at") + '<button id="manual17">Use landmark</button><p>Choosing a start keeps your destination and pauses live tracking.</p><label>Warn above <output id="warnLevel17">' + warning() + ' m</output><input id="weak17" type="range" min="5" max="80" value="' + warning() + '"></label>' + [["warn", "Weak signal alerts", true], ["adaptive", "Request a fresh fix on weak signal"], ["returnCar", "Offer a return trip on arrival"]].map(([k, l, d]) => '<label><input data-gps17="' + k + '" type="checkbox" ' + (o[k] ?? d ? "checked" : "") + "> " + l + "</label>").join("") + b("calibrate17", "Calibration walkthrough") + '</section><section><h3>Session quality</h3><p id="quality17"></p><canvas id="drift17" width="620" height="354"></canvas><small>Orange · raw position / blue · filtered trail / red · deviation / uncertainty circles show reported accuracy.</small><canvas id="uncertainty17" width="620" height="160"></canvas><p>Accuracy radius over time in metres. Timing depends on your device.</p>' + sel("rate17", [0.5, 1, 2, 4, 8].map((x) => [x, x + "×"]), 1, "Playback speed") + '<button id="history17">Replay samples</button><button id="export17">Export summary</button>' + b("failure17", "Simulate failures") + "</section></div>";
      let playing, t0;
      $2("manual17").onclick = () => actions.origin17($2("landmark17").value);
      $2("weak17").oninput = (e) => {
        $2("warnLevel17").textContent = e.target.value + " m";
        o.warning = +e.target.value;
        save();
        redraw();
      };
      c.onchange = (e) => {
        const k = e.target.dataset.gps17;
        if (k) {
          o[k] = e.target.checked;
          s.adapt17 = !!o.adaptive;
          save();
        }
      };
      const draw = (sample) => {
        const area = chart($2("drift17"), data), graph = $2("uncertainty17").getContext("2d");
        graph.fillStyle = "#e9f2f1";
        graph.fillRect(0, 0, 620, 160);
        const top = Math.max(25, ...sample.map((r) => r.accuracy));
        const line = sample.map((r) => r.pt);
        if (line.length > 1) area.line(line, "#176db3", 3);
        sample.forEach((r, i) => {
          const x = 12 + 590 * (r.ts - sample[0].ts) / Math.max(1, sample.at(-1).ts - sample[0].ts);
          graph.fillStyle = r.accuracy > warning() ? "#ae5124" : "#16776d";
          graph.fillRect(x, 150 - 115 * r.accuracy / top, 5, 115 * r.accuracy / top);
          area.dot(r.raw, "#e4871918", r.accuracy * area.scale);
          area.dot(r.raw, "#d07521", 3);
          area.dot(r.pt, "#0772ca", 2);
          if (r.offset > Math.max(10, r.accuracy)) area.dot(r.pt, "#e5262038", Math.min(35, r.offset * 0.5));
        });
        graph.font = "18px sans-serif";
        graph.fillStyle = "#173345";
        graph.fillText("±" + Math.ceil(top) + " m", 10, 23);
      };
      redraw = () => {
        const q = state(), r = report17(rows, warning());
        $2("readiness17").innerHTML = [[isSecureContext, "Secure page"], [q.watch != null, "Watching location"], [!!s.position, "Inside campus"], [!!s.loc && s.accuracy <= 25, "Usable outdoor fix"], [!!s.dest, "Destination selected"], [!!s.path, "Connected route"]].map(([ok, label]) => "<div>" + (ok ? "✓ " : "○ ") + label + "</div>").join("");
        $2("advice17").textContent = s.problem16 === "denied" ? "Allow location in site settings." : s.problem16 === "outside" ? "Choose a gate to preview directions." : !r.count ? "Start GPS outdoors to check accuracy." : !s.loc || s.accuracy > warning() ? "Move away from roofs and walls. Wait for a stable outdoor reading or use a landmark." : "Outdoor signal received. Confirm the map matches your surroundings.";
        $2("quality17").textContent = r.count ? r.count + " fixes · mean ±" + r.average + " m · " + r.weak + " weak · mean movement " + r.meanStep + " m/fix · raw vs filtered " + r.adjustment + " m · " + r.offPath + " off path" : "No session samples. Up to 180 readings stay in memory until GPS stops.";
        if (!playing) draw(rows);
      };
      $2("export17").onclick = () => download("GPS-session.json", JSON.stringify(report17(rows, warning()), null, 2));
      $2("history17").onclick = () => {
        cancelAnimationFrame(playing);
        const sample = rows.slice();
        if (!sample.length) return;
        t0 = performance.now();
        const step = (t) => {
          const part = sample.filter((r) => r.ts - sample[0].ts <= (t - t0) * +$2("rate17").value);
          draw(part);
          playing = part.length < sample.length ? requestAnimationFrame(step) : null;
        };
        step(t0);
      };
      redraw();
      return () => {
        redraw = null;
        cancelAnimationFrame(playing);
      };
    }];
    pages.calibrate17 = ["Check your position", (c) => {
      let n = 0;
      const steps = ["Allow precise location for this site.", "Stand outside with an open view of the sky.", "Compare the blue dot with a gate or building you recognise.", "Check north and rotate your device slowly. Follow any compass prompt from the device.", "If the dot is still wrong, switch to a known landmark."];
      function step() {
        c.innerHTML = '<progress max="5" value="' + (n + 1) + '"></progress><p>' + steps[n] + '</p><button id="next17">' + (n === 4 ? "Check readiness" : "Next") + "</button>";
        $2("next17").onclick = () => ++n === steps.length ? show("signals17") : step();
      }
      step();
    }];
    pages.failure17 = ["GPS failure simulator", (c) => {
      const cases = { denied: "Location denied. Open site settings or choose a manual start.", timeout: "Timeout. Keep the route preview and wait outside.", drift: "Inconsistent movement. Pause guidance and check a landmark.", weak: "Accuracy above 25 m. Hold guidance.", indoor: "No path from inside a building. Preview from a mapped exit.", outside: "Outside campus. Preview from a gate." };
      c.innerHTML = "<p>Simulation only. Your real trip and GPS feed stay unchanged.</p>" + sel("fault17", Object.keys(cases).map((k) => [k, k]), "weak", "Scenario") + '<canvas id="mock17" width="640" height="290"></canvas><p id="mockText17"></p><button id="recover17">Simulate recovery</button>';
      function paint(k) {
        const v = chart($2("mock17"), data), pt2 = data.lines[0][0];
        if (!["denied", "timeout"].includes(k)) v.dot(k === "indoor" ? center(at2(8)) : k === "outside" ? [25, 10] : pt2, k ? "#af412b66" : "#00866d", k === "weak" ? 50 : 9);
        if (k === "drift") v.line([pt2, [pt2[0] + 100, pt2[1] + 60], pt2], "#ad351f", 5);
        $2("mockText17").textContent = cases[k] || "Outdoor position restored. Recalculate from the new position.";
      }
      $2("fault17").onchange = (e) => paint(e.target.value);
      $2("recover17").onclick = () => paint("");
      paint("weak");
    }];
  }

  // explore-campus/maps/3d/sun.mjs
  function sunVector(date, latitude = 13.376, longitude = 77.096) {
    const rad = Math.PI / 180, days = date.getTime() / 864e5 - 10957.5;
    const mean = (357.529 + 0.98560028 * days) * rad;
    const lambda = (280.459 + 0.98564736 * days + 1.915 * Math.sin(mean) + 0.02 * Math.sin(2 * mean)) * rad;
    const tilt = (23.439 - 36e-8 * days) * rad;
    const ra = Math.atan2(Math.cos(tilt) * Math.sin(lambda), Math.cos(lambda));
    const dec = Math.asin(Math.sin(tilt) * Math.sin(lambda)), lat = latitude * rad;
    const hour = (280.46061837 + 360.98564736629 * days + longitude) * rad - ra;
    return [-Math.cos(dec) * Math.sin(hour), Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(hour), Math.sin(lat) * Math.cos(dec) * Math.cos(hour) - Math.cos(lat) * Math.sin(dec)];
  }

  // explore-campus/maps/3d/studio17.mjs
  function shadow17(when, height) {
    const [x, y, z] = sunVector(when);
    return y > 0 ? [-x * height / y, -z * height / y] : null;
  }
  function inspect17(canvas, building, angle, gap2, wire, dimensions) {
    const ctx = canvas.getContext("2d"), [x, z] = center(building), layers = building.floors || 1, h = (building.height || 12) / layers;
    const pts = building.pts.map(([a, b]) => [a - x, b - z]);
    const r = Math.max(8, ...pts.map((p) => Math.hypot(...p))), extent = (h + gap2) * layers;
    const k = Math.min(350 / r, 430 / (r + extent));
    function xy2([a, b], e) {
      const u = a * Math.cos(angle) - b * Math.sin(angle), v = a * Math.sin(angle) + b * Math.cos(angle);
      return [400 + u * k, 282 + (0.48 * v + 0.44 * extent - 0.88 * e) * k];
    }
    function poly(points, colour) {
      ctx.beginPath();
      points.forEach((p) => ctx.lineTo(...p));
      ctx.closePath();
      if (!wire) {
        ctx.fillStyle = colour;
        ctx.fill();
      }
      ctx.strokeStyle = wire ? "#95f4eb" : "#25596b";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = "#102e40";
    ctx.fillRect(0, 0, 800, 540);
    for (let i = 0; i < layers; i++) {
      const lo = i * (h + gap2), hi = lo + h;
      const edges2 = pts.map((p, j) => [p, pts[(j + 1) % pts.length]]).sort(([a], [b]) => xy2(a, 0)[1] - xy2(b, 0)[1]);
      for (const [a, b] of edges2) {
        poly([xy2(a, lo), xy2(b, lo), xy2(b, hi), xy2(a, hi)], "#aac5cd");
        if (!wire) poly([xy2(a, lo + 0.23 * h), xy2(b, lo + 0.23 * h), xy2(b, lo + 0.71 * h), xy2(a, lo + 0.71 * h)], "#266387");
      }
      poly(pts.map((p) => xy2(p, hi)), "#e5e9dc");
    }
    if (dimensions) {
      ctx.font = "bold 18px system-ui";
      ctx.fillStyle = "#ffdf8a";
      ctx.fillText("Model height " + (building.height || 12) + " m · " + layers + " levels", 22, 34);
      pts.forEach((a, j) => {
        const b = pts[(j + 1) % pts.length], p = xy2(a, 0), q = xy2(b, 0);
        if (dist(p, q) < 50) return;
        const u = (p[0] + q[0]) / 2, v = (p[1] + q[1]) / 2;
        ctx.fillStyle = "#0b283d";
        ctx.fillRect(u - 39, v - 16, 78, 27);
        ctx.fillStyle = "#ffdf8a";
        ctx.textAlign = "center";
        ctx.fillText(dist(a, b).toFixed(1) + " m", u, v + 4);
        ctx.textAlign = "left";
      });
    }
  }
  function studio17({ api, $: $2, at: at2, options, actions, pages, button: b, show, close, save, toast, sel, picker }) {
    const { s, twin, data, places, esc, name } = api;
    const buildings = places.filter((p) => p.kind === "building");
    let building = at2(8), tour = [], frame2, restore, clock;
    const stop = document.createElement("button");
    stop.id = "end17";
    stop.textContent = "Stop preview";
    stop.hidden = true;
    document.body.append(stop);
    const halt = () => {
      cancelAnimationFrame(frame2);
      clearInterval(clock);
      stop.hidden = true;
      if (restore) {
        const fn = restore;
        restore = null;
        fn();
      }
    };
    stop.onclick = halt;
    $2("world").addEventListener("pointerdown", halt);
    new MutationObserver(() => {
      if (!$2("campusHome").hidden) halt();
    }).observe($2("campusHome"), { attributes: true, attributeFilter: ["hidden"] });
    const open3 = () => {
      halt();
      close();
      s.reveal();
      if (!twin()) return toast("Open the full map on a WebGL device to use this view.");
      if (!api.state().view3) api.view(true);
      return true;
    };
    pages.scene17 = ["3D studio", (c, id) => {
      if (at2(id)?.kind === "building") building = at2(id);
      const p = s.details17 ?? (s.details17 = { garden: true });
      c.innerHTML = '<div class="grid16"><section>' + picker("build17", building.id, "Inspect building", buildings) + '<canvas id="inspect17" width="800" height="540" aria-label="Building massing study"></canvas><p>Model dimensions and floor slabs are estimates. No rooms are inferred.</p><label>Rotate<input id="angle17" type="range" min="0" max="360" value="24"></label><label>Separate floors<input id="explode17" type="range" min="0" max="15" value="2"></label><div class="row17"><button id="animate17">Explode floors</button><label><input id="dimsMap17" type="checkbox" checked> Dimensions</label><button id="blend17">Photo slider</button></div></section><section><h3>Campus appearance</h3>' + [["wire", "Architectural wireframe"], ["garden", "Flower beds and grass"], ["leaves", "Falling leaves"], ["pairs", "Walking groups"], ["parking", "Parking animation"]].map(([key2, title]) => '<label><input data-detail17="' + key2 + '" type="checkbox" ' + (p[key2] ? "checked" : "") + "> " + title + "</label>").join("") + '<label>Lens focus (m, 0 = off)<input type="range" min="0" max="400" step="5" id="focus17" value="' + (p.focus || 0) + '"></label><button id="open3d17" class="solid16">Show in 3D</button>' + b("sun17", "Sun & shadow") + "<h3>Camera path</h3><p>Add two or more building views. The camera follows them in sequence.</p>" + sel("lens17", [[0, "Courtyard"], [1, "Above"], [2, "Street"]], 0, "View") + '<p id="shots17"></p><div class="row17"><button id="addShot17">Add view</button><button id="undoShot17">Undo</button><button id="travel17">Play path</button></div></section></div>';
      const draw = () => inspect17($2("inspect17"), building, +$2("angle17").value * Math.PI / 180, +$2("explode17").value, p.wire, $2("dimsMap17").checked);
      function info() {
        $2("shots17").textContent = tour.map(([id2]) => name(at2(id2))).join(" → ");
        $2("travel17").disabled = tour.length < 2;
        $2("blend17").disabled = !building.photos?.length;
      }
      info();
      draw();
      let anim;
      c.oninput = (e) => {
        if (e.target.dataset.detail17) p[e.target.dataset.detail17] = e.target.checked;
        building = at2($2("build17").value);
        p.focus = +$2("focus17").value;
        info();
        draw();
      };
      $2("animate17").onclick = () => {
        cancelAnimationFrame(anim);
        const start2 = performance.now();
        const tick = (t) => {
          const n = s.reduced ? 1 : Math.min(1, (t - start2) / 1450);
          $2("explode17").value = n * 15;
          draw();
          if (n < 1) anim = requestAnimationFrame(tick);
        };
        tick(start2);
      };
      $2("open3d17").onclick = () => {
        if (!open3()) return;
        if (p.pairs) s.traffic = true;
        twin().sync();
        twin().frame16(building, +c.querySelector("#lens17").value);
      };
      $2("blend17").onclick = () => {
        if (!open3()) return;
        twin().lens(5, building);
        requestAnimationFrame(() => {
          if (twin()) show("blend17", twin().still16());
        });
      };
      $2("addShot17").onclick = () => {
        tour.push([building.id, +$2("lens17").value]);
        info();
      };
      $2("undoShot17").onclick = () => {
        tour.pop();
        info();
      };
      $2("travel17").onclick = () => {
        if (!open3()) return;
        let i = 0;
        const next = () => {
          if (!api.state().view3 || !twin() || i >= tour.length) return halt();
          const [id2, lens] = tour[i++];
          twin().frame16(at2(id2), lens);
          stop.textContent = "Stop · " + name(at2(id2));
          stop.hidden = false;
        };
        next();
        clock = setInterval(next, 3200);
      };
      return () => cancelAnimationFrame(anim);
    }];
    pages.blend17 = ["Photo and model", (c, image) => {
      if (!image || !building.photos?.length) {
        c.innerHTML = b("scene17", "Choose building");
        return;
      }
      c.innerHTML = "<h3>" + esc(name(building)) + '</h3><div class="blend17"><img src="' + image + '" alt="Rendered building"><img src="' + api.photoURL(building.photos[0]) + '" alt="Campus photo"></div><label>Reveal photo<input id="mix17" type="range" min="0" max="100" value="50"></label>' + b("scene17", "Back to inspection");
      $2("mix17").oninput = (e) => c.querySelector(".blend17").style.setProperty("--pct", e.target.value + "%");
    }];
    pages.sun17 = ["Sun & shadow", (c) => {
      const now = new Date(Date.now() + 198e5).toISOString().slice(0, 10);
      c.innerHTML = '<div class="grid16">' + picker("solarBlock17", building.id, "Building", buildings) + '<label>Day<input id="date17" type="date" value="' + now + '"></label></div><label>Campus time · IST <output id="hour17"></output><input id="sunTime17" type="range" min="0" max="1439" value="900"></label><canvas id="solar17" width="800" height="410"></canvas><p id="shadow17"></p><div class="row17"><button id="previewSun17">Preview light in 3D</button><button id="day17">24-hour time-lapse</button></div><p>Estimated shadows on level ground from model heights. Buildings and trees can obstruct sunlight.</p>';
      let stamp;
      const draw = () => {
        building = at2($2("solarBlock17").value);
        const minutes = +$2("sunTime17").value;
        stamp = Date.parse(($2("date17").value || now) + "T00:00:00+05:30") + minutes * 6e4;
        $2("hour17").textContent = String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
        const vector = shadow17(new Date(stamp), building.height);
        const pts = building.pts;
        const v = chart($2("solar17"), data, [...pts, ...pts.map(([x, y]) => [x + Math.max(-120, Math.min(120, vector?.[0] || 0)), y + Math.max(-120, Math.min(120, vector?.[1] || 0))])]);
        const polygon = (ps, color) => {
          v.c.beginPath();
          ps.forEach((p) => v.c.lineTo(...v.xy(p)));
          v.c.closePath();
          v.c.fillStyle = color;
          v.c.fill();
        };
        if (vector) {
          const roof = pts.map(([x, y]) => [x + vector[0], y + vector[1]]);
          polygon(roof, "#607783");
          pts.forEach((p, i) => {
            const j = (i + 1) % pts.length;
            polygon([p, roof[i], roof[j], pts[j]], "#607783");
          });
        }
        polygon(pts, "#058379");
        $2("shadow17").textContent = vector ? "Shadow length · " + Math.hypot(...vector).toFixed(1) + " m" : "Sun below the horizon";
      };
      c.oninput = draw;
      draw();
      const preview = (play) => {
        const midnight = stamp - +$2("sunTime17").value * 6e4;
        if (!open3()) return;
        const before = s.night;
        restore = () => {
          s.sun17 = null;
          s.night = before;
          twin()?.sync();
        };
        twin().frame16(building, 0);
        stop.hidden = false;
        stop.textContent = "Restore lighting";
        if (!play) {
          s.sun17 = stamp;
          twin().sync();
          return;
        }
        const start2 = performance.now();
        clock = setInterval(() => {
          if (!api.state().view3 || !twin()) return halt();
          const t = (performance.now() - start2) / 24e3;
          if (t >= 1) return halt();
          s.sun17 = midnight + t * 864e5;
          stop.textContent = "Stop · " + String(Math.floor(t * 24)).padStart(2, "0") + "h IST";
          twin().sync();
        }, s.reduced ? 1e3 : 175);
      };
      $2("day17").onclick = () => preview(true);
      $2("previewSun17").onclick = () => preview(false);
    }];
  }

  // frontend/pwa/platform17.mjs
  function platform17({ api, ctx, options, pages, actions, button: b, show, close, at: at2, $: $2, key: key2, save, guest, toast, enter }) {
    const { s, map, state } = api;
    const root = "https://gnanun.github.io/siet-campus-atlas/";
    const local2 = /^https?:/.test(location.protocol) && api.pack && location.hostname !== "appassets.androidplatform.net" && location.origin !== "http://127.0.0.1:8765";
    const base = local2 ? new URL("./", location.href).href : root;
    const recovery = key2 + ".resume17";
    function get() {
      try {
        return JSON.parse(sessionStorage.getItem(recovery));
      } catch {
        return null;
      }
    }
    const forget = () => {
      $2("resume17")?.remove();
      try {
        sessionStorage.removeItem(recovery);
      } catch {
      }
    };
    s.resume17 = () => {
      if (guest()) return;
      const r2 = get();
      if (r2 && Number.isFinite(r2.ts) && r2.ts <= Date.now() && at2(r2.dest) && (r2.from === "gps" || at2(r2.from)) && ["walk", "chair", "bike", "cycle", "car"].includes(r2.mode) && Date.now() - r2.ts < 36e5) return r2;
    };
    s.forget17 = forget;
    s.remember17 = (from, dest, mode) => {
      if (guest()) return;
      if (!at2(dest?.id) || from !== "gps" && !at2(from)) return forget();
      const shortcut = $2("resume17");
      if (shortcut) shortcut.textContent = "Resume · " + api.name(dest);
      try {
        sessionStorage.setItem(recovery, JSON.stringify({ from, dest: dest.id, mode, ts: Date.now() }));
      } catch {
      }
    };
    actions.resume17 = () => {
      const r2 = s.resume17();
      if (!r2) {
        forget();
        return toast("No recent trip in this tab.");
      }
      close();
      s.reveal();
      if (r2.from === "gps") {
        api.liveRoute(at2(r2.dest), r2.mode);
        toast("Waiting for a fresh outdoor position");
      } else api.manual(at2(r2.from), at2(r2.dest), r2.mode);
    };
    actions.forget17 = () => {
      forget();
      s.refresh17?.();
      show("storage17");
    };
    actions.lite17 = () => {
      const u = new URL(location.href);
      if (s.lite17 && api.pack?.lite) {
        location.href = base;
        return;
      }
      if (s.lite17) u.searchParams.delete("lite");
      else u.searchParams.set("lite", "1");
      location.href = u.href;
    };
    const graphics = () => navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4 || navigator.connection?.saveData;
    const adjust = () => {
      if (options().auto17 !== false && graphics() && !s.scene16?.quality) {
        s.scene16 = { ...s.scene16, quality: 0.7 };
        api.twin()?.resize();
      }
    };
    adjust();
    const recover = () => {
      if (!state().view3) return;
      try {
        api.view(false);
        toast("3D interrupted. Your map is available in 2D.");
      } catch {
      }
    };
    addEventListener("unhandledrejection", (e) => {
      if (/WebGL|renderer|shader/i.test(String(e.reason))) recover();
    });
    const r = s.resume17();
    if (r && performance.getEntriesByType("navigation")[0]?.type === "reload" && (!location.hash || location.hash === "#campus") && $2("campusHome").hidden) {
      const resume = document.createElement("button");
      resume.id = "resume17";
      resume.dataset.a16 = "resume17";
      resume.textContent = "Resume · " + api.name(at2(r.dest));
      $2("otherMenu").prepend(resume);
      if (options().autoResume && r.from !== "gps") queueMicrotask(actions.resume17);
      else toast("Trip saved · More → Resume");
      resume.onclick = () => resume.remove();
    }
    pages.storage17 = ["Offline & recovery", (c) => {
      const o = options();
      c.innerHTML = '<div class="grid16"><section><h3>Offline editions</h3><p>Download a self-contained copy. Each includes the route network. The smallest edition keeps the dashboard photo.</p>' + [["lite", "2D essentials"], ["gallery", "2D with photos"], ["model", "2D + 3D without gallery"], ["", "Full V1"]].map(([id, title]) => '<a class="link16" download href="' + base + "SIET-V1" + (id ? "-" + id : "") + '.html">' + title + " ↓</a>").join("") + '<h3>Storage on this device</h3><p id="bytes17" role="status">Checking cached files…</p><button id="remove17">Remove map cache</button>' + b("health", "Check system") + "</section><section><h3>Startup & performance</h3>" + b("lite17", s.lite17 ? "Open full edition" : "Use 2D only") + '<label><input type="checkbox" id="auto17" ' + (o.auto17 === false ? "" : "checked") + '> Adjust graphics for device capacity</label><label><input type="checkbox" id="autoResume17" ' + (o.autoResume ? "checked" : "") + "> Reopen named previews after refresh</label><p>Trips expire after one hour in this tab. GPS and dropped pins are never stored here.</p>" + (s.resume17() ? b("resume17", "Resume trip") + b("forget17", "Forget trip") : "") + "</section></div>";
      $2("auto17").onchange = (e) => {
        o.auto17 = e.target.checked;
        save();
        if (o.auto17) adjust();
        else {
          s.scene16 = o.scene || {};
          api.twin()?.resize();
        }
      };
      $2("autoResume17").onchange = (e) => {
        o.autoResume = e.target.checked;
        save();
      };
      async function storage(remove) {
        const output = c.querySelector("#bytes17");
        try {
          if (location.protocol === "file:" || !window.caches) throw Error();
          const prefix = "siet-pages:" + new URL("./", location.href).href + ":";
          const keys2 = (await caches.keys()).filter((k) => api.pack ? k.startsWith(prefix) : k === "atlas-public-1");
          let count = 0, total = 0;
          for (const k of keys2) {
            if (remove) {
              await caches.delete(k);
              continue;
            }
            const cache = await caches.open(k);
            for (const request of await cache.keys()) {
              const response = await cache.match(request);
              if (response) {
                total += (await response.blob()).size;
                count++;
              }
            }
          }
          if (remove) {
            const registration = await navigator.serviceWorker?.getRegistration();
            if (registration?.scope === new URL("./", location.href).href) await registration.unregister();
          }
          output.textContent = remove ? "Offline cache removed. Reload online to reinstall." : count + " cached files · " + (total / 1048576).toFixed(2) + " MB";
        } catch {
          output.textContent = "Use your browser to manage local files.";
          c.querySelector("#remove17").disabled = true;
        }
      }
      $2("remove17").onclick = () => {
        if (confirm("Remove this edition’s offline cache? You will need internet to reinstall.")) storage(true);
      };
      storage(false);
    }];
    const keys = { "1": "find", "2": "journeys17", "3": "signals17", "4": "scene17", "5": "floors17", "6": "storage17", "0": "studio17" };
    pages.keys17 = ["Keyboard controls", (c) => {
      c.innerHTML = "<p>Press Alt + a number to open a workspace. Use Tab and Shift + Tab to move, Enter to select and Escape to close.</p>" + Object.entries(keys).map(([n, id]) => b(id, n + " · " + (pages[id]?.[0] || "Floor workshop"))).join("") + "<p>Focus a drawing canvas. Arrow keys move the crosshair, Shift makes fine adjustments and Enter selects the point. Use + / − on the map to zoom. F6 jumps between the map and route controls.</p>";
    }];
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey) return;
      if (e.altKey && keys[e.key] && !document.querySelector("dialog[open]:not(#atlas16)")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (keys[e.key] === "floors17") actions.floors17();
        else show(keys[e.key]);
        return;
      }
      if (e.target.matches?.("input,textarea,select,[contenteditable]")) return;
      if (e.key === "F6" && $2("campusHome").hidden && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        (e.target.closest("#routeBar") ? $2(state().view3 ? "world" : "plan") : $2("from")).focus();
        return;
      }
      if (!(e.target instanceof HTMLCanvasElement)) return;
      if (["+", "=", "-"].includes(e.key) && ["plan", "world"].includes(e.target.id)) {
        e.preventDefault();
        map.zoom(e.key === "-" ? 0.8 : 1.25);
        return;
      }
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter"].includes(e.key) || e.target.id === "world") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const canvas = e.target, r2 = canvas.getBoundingClientRect(), step = e.shiftKey ? 1 : 10;
      const x = Math.max(2, Math.min(r2.width - 2, +(canvas.dataset.x17 || r2.width / 2) + (e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0)));
      const y = Math.max(2, Math.min(r2.height - 2, +(canvas.dataset.y17 || r2.height / 2) + (e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0)));
      canvas.dataset.x17 = x;
      canvas.dataset.y17 = y;
      canvas.style.setProperty("--x17", x + "px");
      canvas.style.setProperty("--y17", y + "px");
      const cross2 = $2("cross17") || document.createElement("span");
      cross2.id = "cross17";
      cross2.textContent = "⊕";
      cross2.setAttribute("aria-hidden", "true");
      (canvas.closest("dialog") || document.body).append(cross2);
      cross2.style.left = r2.left + x + "px";
      cross2.style.top = r2.top + y + "px";
      canvas.onblur = () => cross2.remove();
      if (e.key === "Enter") {
        if (canvas.id === "drag16") {
          canvas.key17?.(x, y);
          return;
        }
        const init = { clientX: r2.left + x, clientY: r2.top + y, bubbles: true, pointerId: 1, pointerType: "keyboard" };
        for (const type of ["pointerdown", "pointerup", "click"]) canvas.dispatchEvent(new PointerEvent(type, init));
      }
    }, true);
    const ready = (node) => {
      if (node.nodeType !== 1) return;
      for (const c of [node, ...node.querySelectorAll("canvas")]) if (c.matches("canvas:is(#plan,#world,#paths17,#model16,#mapPreview17,#floorMap,#drag16,#clip17)")) {
        c.tabIndex = 0;
        if (!c.hasAttribute("aria-label")) c.setAttribute("aria-label", "Interactive map · arrow keys and Enter");
      }
    };
    ready(document.body);
    new MutationObserver((events) => {
      for (const event of events) for (const node of event.addedNodes) ready(node);
    }).observe(document.body, { childList: true, subtree: true });
  }

  // explore-campus/tools/workspace17.mjs
  function launch17(ctx) {
    const { api, $: $2, pref, button: b, pages, actions } = ctx;
    const options = () => {
      var _a;
      return (_a = pref()).v17 ?? (_a.v17 = {});
    };
    const enter = (id) => {
      ctx.close();
      api.s.reveal();
      if (id) ctx.show(id);
    };
    const stack = (items) => '<div class="tiles16">' + items.map(([key2, title]) => b(key2, title)).join("") + "</div>";
    const modules = [["journeys17", "Build a walk"], ["compare17", "Compare paths"], ["doors17", "Doors & gates"], ["signals17", "GPS coach"], ["scene17", "3D studio"], ["sun17", "Sun & shadow"], ["floors17", "Floor workshop"], ["storage17", "Offline & recovery"], ["keys17", "Keyboard controls"], ["custom17", "Dashboard layout"]];
    pages.studio17 = ["Map tools", (c) => {
      c.innerHTML = stack(modules) + b("personal", "My campus") + b("desk", "All map tools");
    }];
    actions.floors17 = () => {
      ctx.tools("floors");
      if ($2("work17")) {
        $2("work17").open = true;
        $2("work17").scrollIntoView({ block: "start" });
      }
    };
    $2("otherMenu").insertAdjacentHTML("afterbegin", b("studio17", "Map tools"));
    api.s.parkedPin17 = () => ctx.user().pin?.xy;
    const base = { ...ctx, options, enter, stack, modules };
    platform17(base);
    journeys17(base);
    signals17(base);
    studio17(base);
    home17(base);
    const old = api.s.refresh16;
    api.s.refresh16 = () => {
      old();
      api.s.refresh17?.();
      api.s.cancel17?.();
    };
  }

  // frontend/dashboard/reel.mjs
  function campusReel({ hero, home, pool, pic, label, actions, api, $: $2 }) {
    const frame2 = hero.parentElement, video = $2("fly17"), motion = matchMedia("(prefers-reduced-motion: reduce)");
    const slides = pool.map((_, i) => i);
    const icon = (path) => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true">' + path + "</svg>";
    const photoIcon = icon('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m4 18 5-5 3 3 4-5 5 6"/>');
    const play = icon('<path fill="currentColor" d="m7 4 12 8-12 8Z"/>'), pause = icon('<path stroke-width="4" d="M8 6v12M16 6v12"/>');
    if (pool.length === 1) return { photo: () => 0, stepPhoto() {
    } };
    if (video.dataset.clip && video.canPlayType('video/webm; codecs="vp9"')) slides.splice(2, 0, -1);
    frame2.insertAdjacentHTML("beforeend", '<span id="clipTag" hidden>3D campus flyover</span><section class="slide16"><button data-a16="gallery" id="slideNum" aria-label="Photo gallery">' + photoIcon + '</button><button data-a16="prev" aria-label="Previous photo">' + icon('<path d="m15 6-6 6 6 6"/>') + '</button><button id="autoSlide"></button><button data-a16="next" aria-label="Next photo">' + icon('<path d="m9 6 6 6-6 6"/>') + "</button></section>");
    const toggle = $2("autoSlide");
    let slide = 0, photo = 0, paused = motion.matches || api.s.reduced, visible = false, timer, zoom, drag;
    const active = () => visible && !home.hidden && !home.inert && !document.hidden && !document.querySelector("dialog[open]") && $2("splash13").hidden;
    function controls() {
      const key2 = paused ? "Play slideshow" : "Pause slideshow";
      toggle.dataset.uiLabel = key2;
      toggle.title = api.t(key2);
      toggle.setAttribute("aria-label", toggle.title);
      toggle.innerHTML = paused ? play : pause;
    }
    function sync() {
      clearTimeout(timer);
      if (paused || !active()) {
        zoom?.pause();
        video.pause();
        return;
      }
      if (slides[slide] === -1) {
        video.muted = true;
        video.play().catch((e) => {
          if (e.name !== "AbortError" && !paused && active() && slides[slide] === -1) skipClip();
        });
        timer = setTimeout(() => show(slide + 1), 9500);
      } else {
        zoom?.play();
        timer = setTimeout(() => show(slide + 1), 5500);
      }
    }
    function skipClip() {
      if (slides[slide] !== -1) return;
      slides.splice(slide, 1);
      show(slide);
    }
    function show(index) {
      slide = (index + slides.length) % slides.length;
      const clip = slides[slide] === -1;
      zoom?.cancel();
      zoom = null;
      video.pause();
      if (video.readyState) video.currentTime = 0;
      video.hidden = $2("clipTag").hidden = !clip;
      if (clip) {
        if (!video.src) {
          video.preload = "auto";
          video.src = video.dataset.clip;
        }
        video.poster = hero.src;
      } else {
        photo = slides[slide];
        hero.src = pic(pool[photo]);
        hero.alt = label(pool[photo]);
        if (!motion.matches && !api.s.reduced) {
          const dir = photo % 2 ? 1 : -1;
          zoom = hero.animate([{ transform: "scale(1.035) translateX(" + dir + "%)" }, { transform: "scale(1.11) translateX(" + -dir + "%)" }], { duration: 6100, fill: "both", easing: "ease-in-out" });
          zoom.pause();
          if (!paused && active()) hero.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 440 });
        }
      }
      sync();
    }
    actions.prev = () => show(slide - 1);
    actions.next = () => show(slide + 1);
    toggle.onclick = () => {
      paused = !paused;
      controls();
      sync();
    };
    video.onended = () => {
      if (!paused && active() && !video.hidden) actions.next();
    };
    video.onerror = skipClip;
    frame2.addEventListener("pointerdown", (e) => {
      drag = e.isPrimary && !e.target.closest("button") ? [e.clientX, e.clientY] : null;
    });
    frame2.addEventListener("pointerup", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
      drag = null;
      if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) show(slide + (dx < 0 ? 1 : -1));
    });
    frame2.onpointercancel = () => {
      drag = null;
    };
    motion.addEventListener?.("change", () => {
      if (motion.matches) {
        paused = true;
        controls();
        sync();
      }
    });
    document.addEventListener("visibilitychange", sync);
    const visibility = new MutationObserver(sync);
    for (const element of [home, $2("splash13"), ...document.querySelectorAll("dialog")]) {
      visibility.observe(element, { attributes: true, attributeFilter: ["hidden", "inert", "open"] });
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.25;
      sync();
    }, { threshold: 0.25 }).observe(frame2);
    controls();
    show(0);
    return { photo: () => photo, stepPhoto: (dir) => show(slides.indexOf((photo + dir + pool.length) % pool.length)) };
  }

  // institutions/groups.json
  var groups_default = [
    {
      name: "Engineering",
      summary: "SIET, Polytechnic & MBA",
      places: [
        8,
        7,
        9
      ],
      icon: "M2 9l10-6 10 6-10 6z M6 12v5q6 5 12 0v-5 M22 9v7"
    },
    {
      name: "Medical",
      summary: "Medical College",
      places: [
        21
      ],
      icon: "M5 3v6a5 5 0 0 0 10 0V3M3 3h4m6 0h4m-7 11v2a5 5 0 0 0 10 0v-3m0 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4"
    },
    {
      name: "Hospital",
      summary: "Hospital & research centre",
      places: [
        3
      ],
      icon: "M5 21V4h14v17M2 21h20M12 7v6m-3-3h6M10 21v-4h4v4"
    },
    {
      name: "Allied Health Sciences",
      summary: "AHS",
      places: [
        15
      ],
      icon: "M10 3h4m-4 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10"
    },
    {
      name: "Nursing",
      summary: "Nursing College",
      places: [
        13
      ],
      icon: "M12 21L3 12C-2 4 7 1 12 7c5-6 14-3 9 5z M4 12h5l2-3 2 6 2-3h5"
    },
    {
      name: "Industrial Training",
      summary: "ITI",
      places: [
        14
      ],
      icon: "M2 21V10l6 4v-4l6 4V3h5l2 18zM6 18h1m4 0h1m4 0h1"
    },
    {
      name: "Hostels & dining",
      summary: "Residences, mess & canteen",
      places: [
        10,
        12,
        20,
        23,
        11,
        17,
        5
      ],
      icon: "M3 20V5m0 13h18v-5a3 3 0 0 0-3-3h-7v8m10 0v2M6 13h2V9H6z"
    },
    {
      name: "Staff quarters",
      summary: "North, West & Staff Quarters",
      places: [
        18,
        19,
        22
      ],
      icon: "M2 11l10-8 10 8M5 9v12h14V9M10 21v-7h4v7"
    },
    {
      name: "Sports & outdoors",
      summary: "Grounds, park & landmarks",
      places: [
        2,
        6,
        16,
        31,
        27,
        35,
        1
      ],
      icon: "M12 3l-7 9h3l-5 6h18l-5-6h3zM12 18v4"
    },
    {
      name: "Gates & parking",
      summary: "Campus access",
      places: [
        32,
        33,
        4
      ],
      icon: "M3 21V5l18-2v18M3 9h18M8 21v-6h8v6"
    }
  ];

  // institutions/catalog.mjs
  var campusGroups = groups_default.map((g) => [g.name, g.summary, g.places, g.icon]);

  // explore-campus/components/toolbar.mjs
  function toolbar(api, open) {
    const $2 = (id) => document.getElementById(id);
    const { s } = api;
    const more = $2("others"), menu = $2("otherMenu"), directory = $2("directory"), find = $2("findPlace");
    function pop(which) {
      for (const [control, panel] of [[more, menu], [find, directory]]) {
        panel.hidden = panel !== which;
        control.setAttribute("aria-expanded", String(!panel.hidden));
      }
      if (which === directory) {
        api.refreshPlaces();
        $2("query").focus();
      }
    }
    s.browse = () => pop(directory);
    s.dismiss = () => pop();
    more.onclick = () => pop(menu.hidden ? menu : null);
    find.onclick = () => pop(directory.hidden ? directory : null);
    $2("dismissPlaces").onclick = () => {
      pop();
      find.focus();
    };
    menu.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      pop();
      if (b.dataset.open) open(b.dataset.open);
      if (!document.querySelector("dialog[open]")) more.focus({ preventScroll: true });
    });
    document.addEventListener("pointerdown", (e) => {
      if (!e.target.closest("#directory,#otherMenu,#findPlace,#others")) pop();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && (!menu.hidden || !directory.hidden)) {
        const target = menu.hidden ? find : more;
        pop();
        target.focus();
      }
    });
    const toggle = $2("sheetToggle");
    toggle.onclick = () => api.expandTrip($2("tripContent").hidden);
    return () => pop();
  }

  // frontend/dashboard/portal.mjs
  function portal({ api, open }) {
    const { s, map } = api;
    const $2 = (id) => document.getElementById(id);
    const home = $2("campusHome");
    $2("schools").innerHTML = campusGroups.map(
      ([title, hint, , path], i) => '<button class="school" type="button" data-school="' + i + '" aria-haspopup="dialog" aria-controls="guideSoon"><i><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="' + path + '"/></svg></i><span><b>' + title + "</b><small>" + hint + '</small></span><span class="soon">Coming soon</span></button>'
    ).join("");
    const pop = toolbar(api, open);
    const controls = document.querySelectorAll("body > header,body > aside,body > footer,body > nav,#plan,#viewport,#otherMenu,#directory");
    function change(visible) {
      pop();
      home.hidden = !visible;
      document.body.classList.toggle("atHome", visible);
      for (const e of controls) e.inert = visible;
      if (visible) {
        home.scrollTop = 0;
        home.focus({ preventScroll: true });
      } else {
        api.loadScene();
        $2("routeBar").focus({ preventScroll: true });
        api.twin()?.resize();
        map.draw();
      }
      try {
        sessionStorage.setItem("atlasSurface", visible ? "home" : "map");
      } catch {
      }
    }
    const mark = (surface, add = false, url = location.href) => {
      try {
        history[add ? "pushState" : "replaceState"]({ ...history.state, atlas: surface }, "", url);
      } catch {
      }
    };
    function enter() {
      if (!home.hidden) {
        mark("map", true, "#campus");
        change(false);
      } else pop();
    }
    s.reveal = enter;
    $2("homeButton").onclick = () => {
      if (history.state?.atlas === "map") history.back();
      else {
        mark("home");
        change(true);
      }
    };
    $2("exploreCampus").onclick = enter;
    $2("findEngineering").onclick = () => {
      enter();
      api.choose(api.places.find((p) => p.id === 8));
    };
    const guide = $2("guideSoon");
    $2("schools").onclick = (e) => {
      const card = e.target.closest("[data-school]");
      if (!card) return;
      const [title, hint] = campusGroups[Number(card.dataset.school)];
      $2("guideTitle").textContent = title + " · Coming soon";
      $2("guideText").textContent = hint + ". This guide is in preparation. You can already find outdoor routes on the campus map.";
      guide.showModal();
    };
    $2("guideMap").onclick = () => {
      guide.close();
      enter();
    };
    $2("guideBack").onclick = () => guide.close();
    const policies = $2("policies");
    for (const trigger of document.querySelectorAll("[data-policy]")) trigger.onclick = () => {
      $2("policyTitle").textContent = trigger.textContent;
      for (const part of policies.querySelectorAll("[data-notice]")) part.hidden = part.dataset.notice !== trigger.dataset.policy;
      policies.showModal();
      policies.scrollTop = 0;
    };
    for (const dialog of [guide, policies]) dialog.addEventListener("click", (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
    addEventListener("popstate", (e) => {
      for (const d of document.querySelectorAll("dialog[open]")) d.close();
      change(e.state?.atlas !== "map" && !location.hash);
    });
    addEventListener("hashchange", () => {
      if (location.hash) {
        mark("map");
        change(false);
      }
    });
    let resume = false;
    try {
      resume = performance.getEntriesByType("navigation")[0]?.type === "reload" && sessionStorage.getItem("atlasSurface") === "map";
    } catch {
    }
    const deep = location.hash.length > 1 || new URLSearchParams(location.search).get("view") === "map";
    if ((deep || resume) && history.state?.atlas !== "map") {
      const original = location.href, base = new URL(original);
      base.hash = "";
      base.searchParams.delete("view");
      mark("home", false, base.href);
      mark("map", true, original);
    } else if (!history.state?.atlas) mark("home");
    s.lite17 = !!api.pack?.lite || new URLSearchParams(location.search).has("lite");
    change(!(deep || resume || history.state?.atlas === "map"));
    const splash = $2("splash13");
    let timer, tick, seen = false, seconds = 10;
    try {
      const settings = JSON.parse(localStorage.getItem("atlas.welcome17") || "{}");
      if ([0, 3, 5, 10, 15, 20].includes(settings.seconds)) seconds = settings.seconds;
      splash.dataset.skin = settings.skin || "lagoon";
    } catch {
    }
    splash.style.setProperty("--wait17", seconds + "s");
    try {
      seen = sessionStorage.getItem("intro17") === "seen";
    } catch {
    }
    const finish = () => {
      clearTimeout(timer);
      clearInterval(tick);
      splash.hidden = true;
      home.inert = false;
      try {
        sessionStorage.setItem("intro17", "seen");
      } catch {
      }
    };
    if (deep || resume || seen || !seconds) finish();
    else {
      home.inert = true;
      const start2 = performance.now();
      const draw = () => {
        $2("wait16").textContent = "Opening campus in " + Math.max(1, seconds - Math.floor((performance.now() - start2) / 1e3)) + " s";
      };
      draw();
      tick = setInterval(draw, 250);
      timer = setTimeout(finish, seconds * 1e3);
      $2("skipWelcome").onclick = finish;
      $2("skipWelcome").focus({ preventScroll: true });
    }
  }

  // frontend/dashboard/discover.mjs
  function discover({ api, at: at2, user, links, button: b, actions, pages, show, close, pref, save, $: $2, search: search2, tools }) {
    const { s, places, name, photoURL, esc, languageCode } = api;
    const home = $2("campusHome"), hero = $2("heroPhoto"), original = hero.src;
    const pool = [null, ...api.pack?.edition && !Object.keys(api.pack.photos).length ? [] : [4, 6, 5, 25, 14, 8, 3, 2, 7, 9, 17, 13, 10, 22, 21, 1, 12, 15, 18, 19, 20, 23, 16]];
    const label = (n) => n === null ? "Engineering entrance" : places.filter((p) => p.photos?.includes(n)).map(name).join(" · ") || "Campus photograph";
    const pic = (n) => n === null ? original : photoURL(n);
    let grouped = false;
    const byName = (a, b2) => name(a).localeCompare(name(b2));
    const groups = campusGroups.map(([title, hint, ids]) => ({ title, hint, items: ids.map(at2).filter(Boolean) }));
    const sites = [...$2("siteFooter").querySelectorAll('a[href^="https:"]')].map((a) => [a.innerText.replace(/↗.*/, "").trim(), a.href]);
    function favourite(id) {
      const u = user(), n = Number(id);
      u.favs = u.favs.includes(n) ? u.favs.filter((x) => x !== n) : [...u.favs, n];
      save();
      shortcuts();
    }
    const mini = (items) => items.filter(Boolean).slice(0, 5).map((p) => b("go:" + p.id, name(p))).join("");
    function shortcuts() {
      const u = user(), p = pref();
      if ($2("homeDiscover")) $2("homeDiscover").innerHTML = '<div class="quick16">' + b("engineering", "Engineering ↗", "primary16") + b("find", "Directory") + b("stats", "Campus at a glance") + b("intro", "First visit?") + "</div>" + (u.favs.length ? '<div class="quick16"><b>Favourites</b>' + mini(u.favs.map(at2)) + "</div>" : "") + (u.history.length ? '<div class="quick16"><b>Recent</b>' + mini(u.history.map(at2)) + "</div>" : "");
      const hr = (/* @__PURE__ */ new Date()).getHours(), greeting = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
      home.querySelector(".hero13 small").textContent = p.nickname ? greeting + ", " + p.nickname : "TUMAKURU  /  CAMPUS ATLAS";
      home.dataset.mode = p.dark ? "night" : "day";
      $2("hl16").value = languageCode();
      $2("homeMode").textContent = p.dark ? "☀" : "☾";
      $2("homeMode").title = p.dark ? "Light theme" : "Dark theme";
      for (const card of home.querySelectorAll("[data-school]")) {
        const i = +card.dataset.school;
        card.hidden = !!p.hidden?.includes(i);
        card.style.order = p.first === i ? "-1" : "0";
      }
    }
    $2("homeControls").innerHTML = '<button data-a16="find" class="search16" aria-label="Search campus">⌕ <span>Search campus & tools</span></button><select aria-label="Dashboard language" id="hl16"><option value="en">EN</option><option value="kn">ಕನ್ನಡ</option><option value="hi">हिन्दी</option></select><button id="homeMode" aria-label="Toggle dashboard theme"></button><button data-a16="custom" aria-label="Customise dashboard">⚙</button>';
    $2("homeMode").onclick = () => {
      pref().dark = !pref().dark;
      save();
      shortcuts();
    };
    $2("hl16").onchange = (e) => {
      api.language(e.target.value);
      shortcuts();
    };
    const reel = campusReel({ hero, home, pool, pic, label, actions, api, $: $2 });
    pages.gallery = ["Campus photographs", (c) => {
      const display = () => {
        const slide = reel.photo();
        c.innerHTML = '<img class="lightbox16" alt="' + esc(label(pool[slide])) + '" src="' + pic(pool[slide]) + '"><div class="quick16"><button id="prev16">←</button><b>' + esc(label(pool[slide])) + '</b><button id="next16">→</button><button id="full16">Full screen</button></div>';
        $2("prev16").onclick = () => {
          reel.stepPhoto(-1);
          display();
        };
        $2("next16").onclick = () => {
          reel.stepPhoto(1);
          display();
        };
        $2("full16").onclick = () => {
          if (document.fullscreenElement) document.exitFullscreen();
          else c.classList.contains("expanded16") ? c.classList.remove("expanded16") : c.requestFullscreen ? c.requestFullscreen().catch(() => c.classList.add("expanded16")) : c.classList.add("expanded16");
        };
      };
      const key2 = (e) => {
        if (e.key === "ArrowRight") $2("next16").click();
        if (e.key === "ArrowLeft") $2("prev16").click();
      };
      display();
      document.addEventListener("keydown", key2);
      return () => document.removeEventListener("keydown", key2);
    }];
    pages.custom = ["Your dashboard", (c) => {
      const p = pref();
      c.innerHTML = '<label>Greeting name<input maxlength="28" id="nickname16" value="' + esc(p.nickname || "") + '"></label><label>First card<select id="first16">' + groups.map((g, i) => '<option value="' + i + '" ' + (p.first === i ? "selected" : "") + ">" + esc(g.title) + "</option>").join("") + '</select></label><div class="grid16">' + groups.map((g, i) => '<label><input type="checkbox" value="' + i + '" ' + (!p.hidden?.includes(i) ? "checked" : "") + "> " + esc(g.title) + "</label>").join("") + '</div><button class="solid16" id="saveHome">Save dashboard</button>';
      $2("saveHome").onclick = () => {
        p.nickname = $2("nickname16").value.trim();
        p.first = +$2("first16").value;
        p.hidden = [...c.querySelectorAll("input:not(:checked)[type=checkbox]")].map((e) => +e.value);
        save();
        shortcuts();
        close();
      };
    }];
    pages.intro = ["Your first visit", (c) => {
      const tips = [["Choose your starting point", "Allow location outdoors or choose Engineering Entrance or Medical Entrance in From."], ["Pick a destination", "Search by name, use the directory or tap a building. Approaches are estimated."], ["Preview your trip", "Compare the routes, step through turns and check access before you leave."]];
      let i = 0;
      function page() {
        c.innerHTML = "<p>Step " + (i + 1) + " of 3</p><h3>" + tips[i][0] + "</h3><p>" + tips[i][1] + '</p><button class="solid16" id="tutorialNext">' + (i === 2 ? "Explore campus" : "Next →") + "</button>";
        $2("tutorialNext").onclick = () => {
          if (++i === 3) {
            close();
            s.reveal();
          } else page();
        };
      }
      page();
    }];
    pages.whats = ["Campus guide", (c) => {
      c.innerHTML = '<p>Explore the campus in photos, browse the building directory, save journeys in collections and rehearse turns. The GPS assistant can check permissions before you travel.</p><div class="quick16">' + b("find", "Search the campus") + b("gallery", "Photo gallery") + b("intro", "Take a tour") + "</div>";
    }];
    pages.stats = ["Campus at a glance", (c) => {
      const buckets = [["Destinations", places], ["Buildings", places.filter((p) => p.kind === "building")], ["Gates", places.filter((p) => p.kind === "gate")], ["Saved", user().favs.map(at2).filter(Boolean)]];
      c.innerHTML = '<div class="metrics16">' + buckets.map(([k, v], i) => '<button data-bucket="' + i + '">' + k + "<b>" + v.length + "</b></button>").join("") + '</div><div id="bucket16"></div>';
      const view = (i) => $2("bucket16").innerHTML = mini(buckets[i][1]) + (buckets[i][1].length > 5 ? b("find", "Full directory") : "") || "No saved places yet";
      c.onclick = (e) => {
        const node = e.target.closest("[data-bucket]");
        if (node) view(+node.dataset.bucket);
      };
      view(1);
    }];
    pages.engineering = ["Engineering · SIET", (c) => {
      c.innerHTML = '<img class="wide16" src="' + original + '" alt="SIET entrance"><div class="quick16">' + mini([8, 7, 9, 32].map(at2)) + b("engWalk", "Gate to Engineering") + b("tool:floors", "Floor studio") + "</div><p>Library directions end at the Engineering building. The room is unverified.</p>" + sites.slice(0, 2).map(([label2, url]) => '<a class="link16" href="' + url + '" rel="noreferrer" target="_blank">' + esc(label2) + " ↗</a>").join("");
    }];
    actions.engWalk = () => {
      close();
      s.reveal();
      api.manual(at2(32), at2(8));
    };
    const mark = (text, q) => {
      const i = text.toLocaleLowerCase().indexOf(q);
      return !q || i < 0 ? esc(text) : esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
    };
    function clusters(list) {
      const out = [];
      for (const p of list) {
        const g = out.find((x) => dist(x.point, center(p)) < 80);
        if (g) g.items.push(p);
        else out.push({ point: center(p), items: [p] });
      }
      return out;
    }
    pages.find = ["Search campus", (c) => {
      c.innerHTML = '<input id="search16" type="search" placeholder="Places, tools or websites" aria-label="Search campus and tools"><div class="quick16" id="searchModes"><button data-group="az">A–Z</button><button data-group="groups">Institution</button><button data-group="map">Map</button><button data-group="tools">Tools</button><button data-group="sites">Websites</button></div><div id="results16"></div>';
      let mode = grouped ? "groups" : "az";
      function refresh() {
        const input = $2("search16"), q = input.value.trim().toLowerCase(), result = $2("results16");
        const list = search2(places, q);
        if (!q) list.sort(byName);
        const row = (p) => {
          const n = p.photos?.[0];
          return '<div class="result16"><button data-a16="go:' + p.id + '">' + (n ? '<img loading="lazy" alt="" src="' + photoURL(n) + '">' : "<span>" + esc(name(p)[0]) + "</span>") + "<span>" + mark(name(p), q) + '</span></button><button data-fav="' + p.id + '" aria-label="Favourite ' + esc(name(p)) + '" aria-pressed="' + user().favs.includes(p.id) + '">' + (user().favs.includes(p.id) ? "★" : "☆") + "</button></div>";
        };
        const section = (label2, html2) => html2 ? "<h3>" + esc(label2) + "</h3>" + html2 : "";
        const toolList = Object.entries(links).filter(([k, v]) => v.some((n) => String(n).toLowerCase().includes(q))).map(([k, v]) => b("tool:" + k, v[languageCode() === "kn" ? 1 : languageCode() === "hi" ? 2 : 0])).join("") + Object.entries(pages).filter(([k, [v]]) => !["find", "pin16", "compare", "blend17", "parking17"].includes(k) && (v.toLowerCase().includes(q) || api.t(v).toLowerCase().includes(q))).map(([k, [v]]) => b(k, v)).join("");
        const web = sites.filter(([n, url]) => (n + " " + url).toLowerCase().includes(q)).map(([n, url]) => '<a class="link16" href="' + url + '" target="_blank" rel="noreferrer">' + mark(n, q) + " ↗</a>").join("");
        let html = "";
        if (mode === "az") {
          if (!q) html += section("Recent", mini(user().history.map(at2)));
          if (!q) html += '<div class="letters16">' + [...new Set(list.map((p) => name(p)[0].toUpperCase()))].map((l) => '<button data-letter16="' + list.findIndex((p) => name(p)[0].toUpperCase() === l) + '">' + esc(l) + "</button>").join("") + "</div>";
          html += section((q ? api.t("Places") : "A–Z") + " · " + list.length, list.map(row).join(""));
          if (q) html += section("Tools", toolList) + section("Official websites", web);
        } else if (mode === "groups") html = groups.map((g) => section(g.title, g.items.filter((p) => list.includes(p) || g.title.toLowerCase().includes(q)).map(row).join(""))).join("");
        else if (mode === "tools") html = toolList;
        else if (mode === "sites") html = web + (q ? section("Search within an institution · opens Google", sites.filter(([, url], i) => i !== 1).map(([n, url]) => '<a class="link16" target="_blank" rel="noreferrer" href="https://www.google.com/search?q=' + encodeURIComponent("site:" + new URL(url).hostname.replace(/^www\./, "") + " " + q) + '">' + esc(n) + " ↗</a>").join("")) : "");
        else {
          const bins = clusters(list);
          html = '<div class="cluster16"><svg viewBox="0 0 840 500" preserveAspectRatio="none">' + api.data.lines.map((line) => '<polyline fill="none" stroke="#629b91" stroke-width="5" points="' + line.join(" ") + '"/>').join("") + "</svg>" + bins.map((g, i) => '<button data-bin="' + i + '" aria-label="' + esc(g.items.map(name).join(", ")) + '" style="left:' + g.point[0] / 8.4 + "%;top:" + g.point[1] / 5 + '%">' + g.items.length + "</button>").join("") + '</div><div id="bin16">Select a group to see its places.</div>';
          result.onclick = (e) => {
            if (e.target.dataset.bin) $2("bin16").innerHTML = bins[+e.target.dataset.bin].items.map(row).join("");
          };
        }
        result.innerHTML = html || "<p>No matches. Try a short name.</p>";
        for (const el of c.querySelectorAll("[data-group]")) el.setAttribute("aria-pressed", el.dataset.group === mode);
      }
      c.onclick = (e) => {
        if (e.target.dataset.letter16) c.querySelectorAll(".result16")[+e.target.dataset.letter16]?.scrollIntoView({ block: "start" });
        if (e.target.dataset.group) {
          mode = e.target.dataset.group;
          grouped = mode === "groups";
          refresh();
        }
        if (e.target.dataset.fav) {
          favourite(e.target.dataset.fav);
          refresh();
        }
      };
      $2("search16").oninput = refresh;
      refresh();
      $2("search16").focus();
    }];
    s.refreshShortcuts = shortcuts;
    shortcuts();
    new MutationObserver(() => {
      if (!home.hidden) shortcuts();
    }).observe(home, { attributes: true, attributeFilter: ["hidden"] });
  }

  // explore-campus/navigation/position.mjs
  function positionDesk({ api, $: $2, pref, pages, actions, button, close, show, save, toast }) {
    const { s, data, state } = api;
    const history2 = [];
    let tries = 0, timer, permission, refresh;
    function reset() {
      clearTimeout(timer);
      timer = null;
      tries = 0;
    }
    s.cancel16 = () => {
      reset();
      history2.length = 0;
      delete s.raw16;
      $2("signal16").hidden = true;
      refresh?.();
    };
    s.signal16 = (code) => {
      const badge = $2("signal16");
      if (code) {
        badge.hidden = false;
        badge.textContent = "GPS ?";
        badge.title = code;
      }
      if (!["unavailable", "stale", "timeout"].includes(code)) {
        clearTimeout(timer);
        timer = null;
      } else if (pref().retry && state().watch != null && !timer && tries < 3) {
        timer = setTimeout(() => {
          timer = null;
          if (pref().retry && state().watch != null && state().from === "gps" && permission?.state !== "denied") $2("retryGPS").click();
        }, 4e3 * ++tries);
      }
      refresh?.();
    };
    s.sample16 = (pt2, a, time) => {
      reset();
      const badge = $2("signal16");
      badge.hidden = false;
      badge.textContent = "±" + Math.ceil(a) + "m";
      badge.title = a <= 10 ? "Strong" : a <= 25 ? "Fair" : "Weak";
      history2.push({ pt: pt2, raw: s.raw16 || pt2, a, time });
      if (history2.length > 50) history2.shift();
      refresh?.();
    };
    navigator.permissions?.query({ name: "geolocation" }).then((p) => {
      permission = p;
      p.onchange = () => {
        if (p.state === "denied" && state().watch != null) $2("gps").click();
        if (p.state === "granted" && s.problem16 === "denied") toast("Location enabled. Tap GPS to start.");
        refresh?.();
      };
    }).catch(() => {
    });
    actions.locate16 = () => {
      close();
      api.locate();
    };
    const advice = { outside: "Outside campus. Use a gate as your start.", road: "Move to an outdoor path, or set a manual start.", weak: "Move into an open area away from walls.", stale: "Waiting for a more recent fix.", denied: "Allow Location in browser site settings, then retry.", policy: "Open the campus site directly outside an embedded frame.", insecure: "Open the HTTPS website.", timeout: "Check device location and retry outdoors.", unavailable: "Turn on device location and check battery-saving settings." };
    pages.gps = ["GPS assistant", (c) => {
      c.innerHTML = '<div class="grid16"><section><h3>1 · Check permissions</h3><p id="permission16"></p><h3>2 · Enable precise location</h3><p>Step outside near a path. Choose Allow when prompted.</p>' + button("locate16", "3 · Start GPS", "solid16") + button("sandbox", "Adjust start / test GPS") + '<p><label><input type="checkbox" id="retry16" ' + (pref().retry ? "checked" : "") + '> Retry temporary signal loss up to three times</label></p></section><section><h3>Last 50 readings · accuracy in metres</h3><canvas id="timeline16" width="640" height="140"></canvas><p id="sample16"></p><canvas id="accuracy16" width="640" height="330"></canvas><small>Orange · raw uncertainty / blue · filtered GPS / green · nearest mapped path. Readings stay in memory.</small></section></div>';
      $2("retry16").onchange = (e) => {
        pref().retry = e.target.checked;
        save();
        reset();
        s.signal16(s.problem16);
      };
      refresh = () => {
        $2("permission16").textContent = (permission?.state || "Check site settings") + " · " + (advice[s.problem16] || (!isSecureContext ? "HTTPS required" : state().watch != null ? "Tracking enabled" : "Ready to check")) + (tries ? " · Retry " + tries + "/3" : "");
        const plot = $2("timeline16").getContext("2d"), m2 = Math.max(25, ...history2.map((h) => h.a));
        plot.fillStyle = "#edf4f6";
        plot.fillRect(0, 0, 640, 140);
        plot.font = "20px sans-serif";
        const view = chart($2("accuracy16"), data);
        history2.forEach(({ a, raw }, i) => {
          plot.fillStyle = a <= 10 ? "#087261" : a <= 25 ? "#315da9" : "#b54b18";
          plot.fillRect(12 * i + 6, 134 - a / m2 * 105, 9, Math.max(2, a / m2 * 105));
          view.dot(raw, "#ef6e2036", Math.max(5, a * view.scale));
        });
        const last = history2.at(-1);
        if (!last) {
          $2("sample16").textContent = "No on-campus fixes yet.";
          return;
        }
        const hit = snap(last.pt, available(data, "walk", state().strict));
        view.dot(last.pt, "#185ab8", 7);
        if (hit.point) view.dot(hit.point, "#007952", 4);
        plot.fillText("±" + Math.round(m2) + " m", 10, 24);
        $2("sample16").innerHTML = '<i class="signal16 ' + (last.a <= 10 ? "good" : "") + '"></i>';
        $2("sample16").append((last.a <= 10 ? "Strong" : last.a <= 25 ? "Fair" : "Weak") + " · " + new Date(last.time).toLocaleTimeString() + " · ±" + Math.ceil(last.a) + " m · filtering shift " + dist(last.pt, last.raw).toFixed(1) + " m · " + (hit.point ? Math.round(hit.d) + " m to path" : "no mapped path"));
      };
      refresh();
      return () => {
        refresh = null;
      };
    }];
    pages.sandbox = ["GPS playground", (c) => {
      c.innerHTML = '<p>Simulation only. Drag the blue marker to a path. Only “Use manual start” changes your trip.</p><canvas id="drag16" width="940" height="520"></canvas><label>Simulated accuracy <input type="range" id="error16" min="1" max="100" value="15"></label><p id="read16" role="status"></p><button id="demo16">Play sample</button><button id="use16" class="solid16">Use manual start</button>';
      const canvas = $2("drag16"), road = data.lines.slice().sort((a, b) => b.length - a.length)[0];
      let pt2 = s.position || road[0], view, interval, i = 0;
      function paint() {
        const a = +$2("error16").value;
        view = chart(canvas, data);
        const hit = snap(pt2, available(data, "walk", state().strict));
        view.dot(pt2, "#0069fd33", a * view.scale);
        view.dot(pt2, "#035ec4", 11);
        if (hit.point) view.dot(hit.point, "#02785d", 6);
        $2("read16").textContent = "±" + a + " m · " + (hit.point ? Math.round(hit.d) + " m from nearest path" : "No open paths");
      }
      function stop() {
        clearInterval(interval);
        interval = null;
        $2("demo16").textContent = "Play sample";
      }
      canvas.key17 = (x, y) => {
        stop();
        pt2 = view.world([x * canvas.width / canvas.clientWidth, y * canvas.height / canvas.clientHeight]);
        paint();
      };
      canvas.onpointerdown = (e) => {
        stop();
        canvas.setPointerCapture(e.pointerId);
        canvas.onpointermove(e);
      };
      canvas.onpointermove = (e) => {
        if (!canvas.hasPointerCapture(e.pointerId)) return;
        const r = canvas.getBoundingClientRect();
        pt2 = view.world([(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]);
        paint();
      };
      $2("error16").oninput = paint;
      $2("demo16").onclick = () => {
        if (interval) return stop();
        $2("demo16").textContent = "Pause";
        interval = setInterval(() => {
          pt2 = road[i++ % road.length];
          paint();
        }, 650);
      };
      $2("use16").onclick = () => {
        stop();
        if (api.manualPin(pt2)) {
          close();
          toast("Manual start set on a walking path");
        } else $2("read16").textContent = "Choose an open path within 20 m, clear of walls.";
      };
      paint();
      return () => clearInterval(interval);
    }];
  }

  // explore-campus/maps/3d/controls.mjs
  function sceneDesk({ api, $: $2, at: at2, pref, save, pages, actions, show, close, button: b, sel, toast }) {
    const { s, places, name, esc, photoURL, twin, data } = api;
    const buildings = places.filter((p) => p.kind === "building");
    const config = () => {
      var _a;
      return s.scene16 = (_a = pref()).scene ?? (_a.scene = { glow: true, gates: true, walkers: true, splash: true, sky: true });
    };
    config();
    const stop = document.createElement("button");
    stop.id = "show16";
    stop.hidden = true;
    document.body.append(stop);
    let timer, selected = at2(8);
    function halt() {
      clearInterval(timer);
      stop.hidden = true;
    }
    stop.onclick = () => {
      halt();
      show("cinema", selected.id);
    };
    new MutationObserver(() => {
      if (!$2("campusHome").hidden) halt();
    }).observe($2("campusHome"), { attributes: true, attributeFilter: ["hidden"] });
    $2("world").addEventListener("pointerdown", halt);
    function start2() {
      halt();
      close();
      s.reveal();
      if (!twin()) {
        toast("3D needs WebGL. Try again once the scene loads.");
        return false;
      }
      if (!api.state().view3) api.view(true);
      return true;
    }
    actions.scene16 = (k) => {
      if (!start2()) return;
      if (k === "tour" || k === "intro" || k === "orbit") {
        if (s.reduced) {
          twin().frame16(selected, 0);
          return toast("Reduced motion is on. Showing a still view.");
        }
        if (k === "intro") return api.fly();
        if (k === "orbit") return twin().lens(6, selected);
        let n = 0;
        const next = () => {
          if (!api.state().view3 || s.reduced || n === buildings.length) return halt();
          selected = buildings[n++];
          twin().frame16(selected, n % 3);
          stop.hidden = false;
          stop.textContent = name(selected) + " · Stop";
        };
        next();
        timer = setInterval(next, 5100);
        return;
      }
      if (k === "model") return twin().lens(4, selected);
      if (k === "compare") {
        twin().lens(5, selected);
        const chosen = selected;
        requestAnimationFrame(() => {
          if (!api.state().view3) return;
          const still = twin().still16();
          show("compare", { chosen, still });
        });
        return;
      }
      twin().frame16(selected, +k);
    };
    pages.compare = ["Photo & model", (c, { chosen, still }) => {
      c.innerHTML = "<h3>" + esc(name(chosen)) + '</h3><div class="grid16"><div>Campus photograph<img class="pair16" src="' + photoURL(chosen.photos[0]) + '" alt="Campus photo"></div><div>3D model<img class="pair16" src="' + still + '" alt="3D model"></div></div>' + b("cinema:" + chosen.id, "Camera controls");
    }];
    s.info16 = (p) => {
      halt();
      show("pin16", p);
    };
    pages.pin16 = ["Map pin", (c, p) => {
      c.innerHTML = "<h3>" + esc(name(p)) + "</h3>" + (p.photos?.length ? '<img class="wide16" src="' + photoURL(p.photos[0]) + '" alt="">' : "") + "<p>" + esc(p.description || p.kind) + "</p><p>" + Math.round(dist(s.position || data.openings.find((o) => o.official).center, center(p))) + " m straight line from " + (s.position ? "GPS" : "the first gate") + " · " + (p.gates?.length || 0) + " mapped approaches</p>" + b("go:" + p.id, "Directions", "solid16") + b("cinema:" + p.id, "Camera controls");
    }];
    pages.cinema = ["3D showcase", (c, id) => {
      const o = config();
      selected = at2(id) || s.dest && at2(s.dest.id) || selected;
      c.innerHTML = '<div class="grid16"><section>' + sel("place16", places.map((p) => [p.id, name(p)]), selected.id, "Choose a place or tap the scale model") + '<canvas id="model16" width="730" height="440"></canvas><div id="shots16" class="quick16"></div></section><section><h3>Scene settings</h3>' + sel("quality16", [["0", "Adaptive"], ["0.55", "Power saver"], ["0.85", "Balanced"], ["1", "High"]], String(o.quality || 0), "Render quality") + '<div class="tiles16">' + Object.entries({ info: "Info pins", distances: "Show distances", border: "Campus outline", glow: "Selection glow", clear: "Fade buildings on routes", raised: "Elevate route", gates: "Moving barriers", walkers: "Crossing pedestrians", splash: "Water spray", sky: "Drifting clouds" }).map(([k, v]) => '<label><input type="checkbox" data-effect="' + k + '" ' + (o[k] ? "checked" : "") + "> " + v + "</label>").join("") + "</div><p>Distances are straight lines from GPS or the first gate. Animation respects reduced motion and power saving.</p></section></div>";
      function paint() {
        const m2 = $2("model16"), v = chart(m2, data);
        for (const p of places) v.dot(center(p), "#206666", 6);
        v.dot(center(selected), "#e56d15", 12);
        m2.onclick = (e) => {
          const pt2 = v.world([e.offsetX * m2.width / m2.clientWidth, e.offsetY * m2.height / m2.clientHeight]);
          selected = places.slice().sort((a, b2) => dist(center(a), pt2) - dist(center(b2), pt2))[0];
          $2("place16").value = selected.id;
          paint();
        };
        $2("shots16").innerHTML = [["intro", "Fly over"], ["tour", "Auto showcase"], ["model", "Scale model"], ["0", "Courtyard"], ["1", "Top"], ["2", "Low angle"], ["orbit", "Orbit 360°"], ...selected.photos?.length ? [["compare", "Photo vs model"]] : []].map(([k, v2]) => b("scene16:" + k, v2)).join("");
      }
      paint();
      c.onchange = (e) => {
        const el = e.target;
        if (el.id === "place16") {
          selected = at2(el.value);
          paint();
          return;
        }
        if (el.id === "quality16") o.quality = Number(el.value);
        if (el.dataset.effect) o[el.dataset.effect] = el.checked;
        save();
        twin()?.resize();
        twin()?.sync();
      };
    }];
  }

  // explore-campus/tools/atlas16.mjs
  function atlas16(ctx) {
    const { api, save, user, open, at: at2, links } = ctx;
    const { s, places, name, esc, map, state } = api;
    const $2 = (id) => document.getElementById(id), dlg = $2("atlas16");
    const pref = () => {
      var _a;
      return (_a = user()).atlas16 ?? (_a.atlas16 = {});
    };
    const pages = {}, actions = {};
    let teardown = () => {
    }, timer;
    const button = (id, text, style = "") => '<button type="button" data-a16="' + esc(id) + '" class="' + style + '">' + esc(text) + "</button>";
    const toast = (text) => {
      const t = $2("toast16");
      t.textContent = text;
      t.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => t.hidden = true, 3800);
    };
    s.modelNote = toast;
    const dispose = () => {
      teardown();
      teardown = () => {
      };
    };
    const close = () => {
      dispose();
      dlg.close();
    };
    dlg.addEventListener("close", () => {
      if (!dlg.open) dispose();
    });
    const tools = (id) => {
      close();
      s.reveal();
      open(id);
    };
    const show = (id, arg) => {
      dispose();
      const item = pages[id];
      if (!item) return;
      if (api.pack?.scene && ["cinema", "scene17"].includes(id)) {
        s.reveal();
        api.loadScene(true);
      }
      dlg.dataset.panel = id;
      dlg.innerHTML = '<div class="cap16">' + (id !== "desk" && !document.body.classList.contains("atHome") ? button("desk", "‹", "back16") : "") + '<h2 id="atlasTitle">' + esc(item[0]) + "</h2>" + button("close", "×", "close16") + '</div><div id="view16"></div>';
      if (!dlg.open) dlg.showModal();
      const cleanup = item[1]($2("view16"), arg);
      if (typeof cleanup === "function") teardown = cleanup;
      dlg.scrollTop = 0;
    };
    const run = (key2) => {
      const [k, arg] = key2.split(":");
      if (pages[k]) return show(k, arg);
      if (actions[k]) return actions[k](arg);
    };
    const error = (e) => {
      console.warn(e);
      toast("Unable to complete this action. Try again or switch to 2D.");
    };
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-a16]");
      if (btn) try {
        Promise.resolve(run(btn.dataset.a16)).catch(error);
      } catch (err) {
        error(err);
      }
    });
    const base = { ...ctx, $: $2, pref, pages, actions, show, close, tools, button, toast, run, dlg };
    actions.close = close;
    actions.tool = (k) => {
      if (k === "home" || Object.hasOwn(links, k)) tools(k);
    };
    actions.go = (id) => {
      const p = at2(id);
      if (p) {
        close();
        s.reveal();
        api.choose(p);
      }
    };
    pages.desk = ["Campus workspace", (c) => {
      c.innerHTML = '<div class="tiles16">' + button("studio17", "Map tools") + ["find", "route", "range", "gps", "cinema", "view", "health", "saved"].map((k, i) => button(k, ["Find a place or tool", "Route studio", "Walking range", "GPS assistant", "3D showcase", "Display & access", "System health", "Route collections"][i])).join("") + button("tool:floors", "Floor studio") + button("tool:home", "All tools") + "</div>";
    }];
    function apply() {
      const p = pref(), b = document.body;
      for (const k of ["left", "senior", "dual", "navOff"]) b.classList.toggle(k + "16", !!p[k]);
      s.dual16 = !!p.dual;
      s.colors16 = p.palette || "standard";
      b.dataset.palette16 = s.colors16;
      b.style.setProperty("--size16", (p.buttons || 44) + "px");
      b.style.setProperty("--cue16", (p.cues || 16) + "px");
      s.speed16 = p.speed || 1;
      s.lock16 = !!p.lock;
      map.draw();
    }
    pages.view = ["Display & access", (c) => {
      const p = pref();
      c.innerHTML = '<div class="grid16">' + ctx.sel("colors16", [["standard", "Original"], ["blue", "Blue / orange"], ["purple", "Violet / yellow"], ["mono", "Black / white"]], p.palette || "standard", "Route colours") + [["buttons", "Map button size", 40, 58, 44], ["cues", "Direction text", 14, 26, 16]].map(([key2, label, min, max, value]) => "<label>" + label + " <output>" + (p[key2] || value) + ' px</output><input type="range" data-range="' + key2 + '" min="' + min + '" max="' + max + '" value="' + (p[key2] || value) + '"></label>').join("") + [["senior", "Simple controls & large print"], ["left", "Left-handed controls"], ["dual", "English + ಕನ್ನಡ labels"], ["navOff", "Hide phone tab bar"], ["lock", "Keep map facing north"]].map(([key2, label]) => '<label><input data-switch="' + key2 + '" type="checkbox" ' + (p[key2] ? "checked" : "") + "> " + label + "</label>").join("") + "</div>" + button("close", "Done", "solid16");
      c.oninput = (e) => {
        const el = e.target;
        if (el.dataset.range) {
          p[el.dataset.range] = +el.value;
          el.previousElementSibling.value = el.value + " px";
        }
        if (el.dataset.switch) p[el.dataset.switch] = el.checked;
        if (el.id === "colors16") p.palette = el.value;
        apply();
        save();
        if (p.lock) map.rotate(null);
        if (el.dataset.switch === "dual") api.language(api.languageCode());
      };
    }];
    pages.health = ["System health", (c) => {
      const started = performance.now();
      let frames = 0, id;
      c.innerHTML = '<div id="metrics16"></div><progress id="cache16" max="100" value="0"></progress><p id="cacheText16" role="status"></p>' + button("checkCache", "Check offline files") + (api.pack?.scene ? button("cacheMedia", "Save 3D and photos offline") + '<p role="status" id="mediaStatus"></p>' : "") + button("safe", "Use 2D") + button("tool:test13", "Run diagnostics");
      const update = () => {
        const t = (performance.now() - started) / 1e3;
        c.querySelector("#metrics16").innerHTML = '<div class="metrics16">' + [["Renderer", state().view3 ? "WebGL" : "Canvas"], ["Frame rate", Math.round(frames / Math.max(t, 0.1)) + " fps"], ["Connection", navigator.onLine ? "Online" : "Offline"], ["Page load", Math.round(performance.getEntriesByType("navigation")[0]?.duration || 0) + " ms"], ["Destinations", places.length], ["GPS", state().watch != null ? "Active" : "Off"]].map(([l, v]) => "<div>" + l + "<b>" + v + "</b></div>").join("") + "</div>";
      };
      const loop = () => {
        frames++;
        id = requestAnimationFrame(loop);
      };
      loop();
      update();
      const handle = setInterval(update, 1e3);
      actions.checkCache();
      return () => {
        cancelAnimationFrame(id);
        clearInterval(handle);
      };
    }];
    function cacheState(n, message) {
      s.cache16 = [n, message];
      if ($2("cache16")) {
        $2("cache16").value = n;
        $2("cacheText16").textContent = message;
      }
    }
    actions.safe = () => {
      close();
      s.reveal();
      api.view(false);
      toast("Using the 2D map");
    };
    actions.cacheMedia = () => {
      if (!s.saveMedia || !navigator.serviceWorker?.controller) {
        $2("mediaStatus").textContent = "Wait for the map cache to finish, then retry.";
        return;
      }
      $2("mediaStatus").textContent = "Saving media…";
      s.saveMedia();
    };
    navigator.serviceWorker?.addEventListener("message", (e) => {
      if (!e.data?.atlasTotal) return;
      const { atlasSaved: n, atlasTotal: total, atlasDone: done } = e.data;
      const msg = n === total ? "3D and photos ready offline" : n + " of " + total + " media files saved" + (done ? " · reconnect and retry" : "");
      if ($2("mediaStatus")) $2("mediaStatus").textContent = msg;
      if (n === total) s.offlineStatus = "Ready offline";
    });
    actions.checkCache = async () => {
      if (location.protocol === "file:") return cacheState(100, api.pack?.edition ? "Portable edition · " + api.pack.edition : "Portable copy · all 23 campus photos and maps are embedded.");
      if (!("caches" in window)) return cacheState(0, "Offline storage unavailable.");
      try {
        if (s.cache16?.[0] > 0 && s.cache16[0] < 100 && performance.now() - (s.cacheAt16 || 0) < 2e4) return cacheState(...s.cache16);
        const urls = api.pack ? ["index.html", "app.webmanifest", "192.png", "512.png"] : ["./", "api/data", "scene.js", "app.mjs", "style.css"];
        let n = 0;
        for (const url of urls) if (await caches.match(new URL(url, location.href))) n++;
        cacheState(n * 100 / urls.length, n + " of " + urls.length + " core files cached" + (n === urls.length ? " · available offline" : " · keep the page open"));
        if (api.pack?.scene && $2("mediaStatus")) {
          const media = [api.pack.scene, api.pack.video, ...Object.values(api.pack.photos)];
          const files = await Promise.all(media.map((path) => caches.match(new URL(path, location.href))));
          if ($2("mediaStatus")) $2("mediaStatus").textContent = files.filter(Boolean).length + " of " + media.length + " media files saved";
        }
        if (!n) s.checkUpdate?.().catch(() => {
        });
      } catch {
        cacheState(0, "Storage unavailable in this browser.");
      }
    };
    navigator.serviceWorker?.addEventListener("message", (e) => {
      if (e.data?.atlasProgress) {
        s.cacheAt16 = performance.now();
        cacheState(e.data.atlasProgress, e.data.atlasProgress === 100 ? "100% · Core map saved" : e.data.atlasProgress + "% · Saving campus files");
      }
    });
    function extras() {
      const nav2 = document.createElement("div");
      nav2.id = "map16";
      nav2.role = "navigation";
      nav2.setAttribute("aria-label", "Campus shortcuts");
      nav2.innerHTML = [["find", "Search"], ["route", "Trip"], ["gps", "GPS"], ["desk", "Tools"]].map(([k, v]) => button(k, v)).join("");
      document.body.append(nav2);
      $2("otherMenu").insertAdjacentHTML("afterbegin", button("desk", "Campus workspace") + button("route", "Route studio") + button("cinema", "3D showcase") + button("gps", "GPS assistant") + button("view", "Display & access"));
      const turn = $2("turn");
      new MutationObserver(() => {
        if (turn.textContent !== s.cue16) {
          delete turn.dataset.cue16;
          delete turn.dataset.remaining;
        }
      }).observe(turn, { childList: true });
      $2("tripHead").insertAdjacentHTML("beforeend", '<button id="routeDesk" data-a16="route">Trip ↗</button>');
      $2("gps").insertAdjacentHTML("afterend", '<button id="signal16" hidden data-a16="gps" aria-label="GPS accuracy"></button>');
    }
    extras();
    const rail = $2("mapButtons");
    let pending;
    function fitButtons() {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        if (document.body.matches(".atHome,.focusNav,.thumb,.split13,.photo13")) return;
        const panel = $2("campusPanel").getBoundingClientRect();
        const available2 = innerHeight - panel.top + 5;
        if (panel.height)
          document.body.style.setProperty("--panelSpace", Math.ceil(available2) + "px");
        const buttons = [...rail.children].filter((el) => el.offsetHeight);
        if (!buttons.length) return;
        const h = parseFloat(getComputedStyle(rail).maxHeight);
        const step = Math.max(...buttons.map((el) => el.offsetHeight)) + 3;
        const rows = Math.max(1, Math.floor((h - 7) / step));
        const cols = Math.ceil(buttons.length / rows);
        rail.style.setProperty("--mapCols", String(Math.max(1, Math.min(cols, Math.floor(innerWidth / step)))));
      });
    }
    const layout = new ResizeObserver(fitButtons);
    for (const element of [rail, $2("plan"), $2("viewport"), $2("campusPanel"), ...rail.children]) layout.observe(element);
    new MutationObserver(fitButtons).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    addEventListener("resize", fitButtons);
    discover({ ...base, search });
    tripDesk(base);
    positionDesk(base);
    sceneDesk(base);
    launch17(base);
    s.refresh16 = () => {
      s.scene16 = pref().scene || {};
      apply();
    };
    apply();
    const nav = $2("campusPanel");
    let start2;
    nav.addEventListener("touchstart", (e) => {
      start2 = e.touches.length === 1 && !e.target.closest("select,input,textarea,button,details") ? e.touches[0] : null;
    }, { passive: true });
    nav.addEventListener("touchend", (e) => {
      const end = e.changedTouches[0];
      if (!start2 || !end) return;
      const dx = end.clientX - start2.clientX, dy = end.clientY - start2.clientY;
      start2 = null;
      if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy)) return;
      const q = state();
      if (q.active) return;
      if (q.route?.paths.length > 1 && e.target.closest(".choiceCard,.turnCard,#steps")) api.pickPath((q.index + (dx < 0 ? 1 : -1) + q.route.paths.length) % q.route.paths.length);
      else if (s.dest) {
        const i = places.indexOf(s.dest);
        api.choose(places[(i + (dx < 0 ? 1 : -1) + places.length) % places.length]);
      }
    }, { passive: true });
    let lastTap;
    for (const el of [$2("world"), $2("plan")]) {
      el.addEventListener("pointerup", (e) => {
        if (e.pointerType !== "touch" || s.guiding) return;
        if (lastTap && e.timeStamp - lastTap.t < 340 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 28) {
          if (s.dest) map.fit(s.dest.pts);
          else map.zoom(1.6);
          lastTap = null;
        } else lastTap = { t: e.timeStamp, x: e.clientX, y: e.clientY };
      });
    }
    const head = $2("tripHead");
    head.onpointerdown = (e) => {
      if (e.target.closest("button") || !s.dest || matchMedia("(orientation:landscape) and (min-width:660px) and (max-height:480px)").matches) return;
      const y = e.clientY, old = nav.getBoundingClientRect().height;
      head.setPointerCapture(e.pointerId);
      head.onpointermove = (move) => {
        const h = Math.max(90, Math.min(innerHeight * 0.72, old + y - move.clientY));
        if (Math.abs(move.clientY - y) < 5) return;
        if ($2("tripContent").hidden) api.expandTrip(true);
        document.body.style.setProperty("--dock", h + 18 + "px");
        nav.style.height = h + "px";
        map.draw();
      };
      head.onpointerup = head.onpointercancel = () => {
        head.onpointermove = null;
      };
    };
    const reset = () => {
      document.body.style.removeProperty("--dock");
      nav.style.height = "";
    };
    for (const id of ["sheetToggle", "endRoute", "to", "from"]) $2(id).addEventListener(id === "from" || id === "to" ? "change" : "click", reset);
    addEventListener("resize", reset);
    head.ondblclick = reset;
    s.arrived16 = (p) => {
      toast("✓ Arrived · " + name(p));
      $2("toast16").classList.add("celebrate");
      setTimeout(() => $2("toast16").classList.remove("celebrate"), 3600);
    };
    window.addEventListener("error", (e) => {
      if (e.target instanceof HTMLImageElement) {
        e.target.hidden = true;
        return;
      }
      if (e.error && state().view3) {
        try {
          api.view(false);
          toast("Rendering interrupted. Recovered in 2D.");
        } catch {
        }
      }
    }, true);
  }

  // explore-campus/tools/learning.mjs
  function attendancePlan(total, present, percent) {
    if (!(total >= present && present >= 0 && percent > 0 && percent <= 100)) throw Error("Check attendance values.");
    const need = percent === 100 ? total === present ? 0 : Infinity : Math.max(0, Math.ceil((percent * total - present * 100) / (100 - percent)));
    return { need, miss: Math.max(0, Math.floor(present * 100 / percent - total)) };
  }
  function learning(ctx) {
    const { api, user, pref, actions, pages, at: at2, field, btn, save, open, notice, note, $: $2, download, schematic } = ctx;
    const { places, name, esc, runTrip, monitor } = api;
    const day = (d) => localStamp(d).slice(0, 10), today = () => day(/* @__PURE__ */ new Date());
    const p = () => {
      var _a;
      return (_a = pref()).study ?? (_a.study = { subjects: [], log: {}, target: 75 });
    };
    const stats = () => {
      var _a, _b;
      return (_a = p().log)[_b = today()] ?? (_a[_b] = { focus: 0, tasks: 0 });
    };
    const score = (x) => Math.min(100, Math.round((x?.focus || 0) * 0.8 + (x?.tasks || 0) * 15));
    const suite = () => user().suite || {};
    const record = () => suite().marks || [];
    const next = () => user().schedule.map((x) => ({ ...x, when: nextEntry(x) })).filter((x) => x.when > Date.now()).sort((a, b) => a.when - b.when);
    const subjects = () => p().subjects;
    function weekReport() {
      return Array.from({ length: 7 }, (_, i) => {
        let d = /* @__PURE__ */ new Date();
        d.setDate(d.getDate() - 6 + i);
        let date = day(d), x = p().log[date];
        return [date, x?.focus || 0, x?.tasks || 0, score(x)];
      });
    }
    function timetable() {
      const exams = next().filter((x) => x.type === "Exam");
      const queue = subjects().map((x) => ({ ...x, remain: Math.ceil(Math.max(0, x.total - x.done) / 25) }));
      for (const x of exams) queue.push({ label: "Revise " + x.title, remain: Math.min(12, Math.max(1, Math.ceil((x.when - Date.now()) / 864e5))), until: x.when });
      let plan = [], idx = 0;
      const busy = user().schedule.flatMap((x) => Array.from({ length: 8 }, (_, i) => {
        let d = /* @__PURE__ */ new Date();
        d.setDate(d.getDate() + i);
        d.setHours(0, 0, 0, 0);
        let date = +nextEntry(x, d);
        return [date, date + (x.duration || 60) * 6e4];
      }));
      for (let i = 0; i < 8; i++) {
        const d = /* @__PURE__ */ new Date();
        d.setDate(d.getDate() + i);
        d.setHours(p().hour ?? 17, 0, 0, 0);
        for (let n = 0; n < (p().blocks || 3); n++, d.setMinutes(d.getMinutes() + 30)) {
          const end = +d + 15e5;
          if (d < Date.now() || busy.some(([a, b]) => +d < b && end > a)) continue;
          const eligible = queue.filter((x2) => x2.remain > 0 && (!x2.until || +x2.until >= end));
          if (!eligible.length) continue;
          const x = eligible[idx++ % eligible.length];
          x.remain--;
          plan.push(note(localStamp(d).replace("T", " · ") + " · " + x.label));
        }
      }
      return plan.join("") || note("Add a study goal or an upcoming exam, then choose available hours.");
    }
    pages.learn13 = (c) => {
      const x = stats();
      c.innerHTML = btn("week", "Timetable") + btn("student", "My day") + btn("records", "Tasks & attendance") + "<h3>Daily score · " + score(x) + " / 100</h3>" + note("0.8 points per study minute and 15 per completed task, up to 100.") + '<div class="card"><b id="pom13"></b><div>' + btn("cycle13", "Start 25 / 5") + btn("stop13", "Stop") + "</div><small>Four focus sessions, then a 15-minute break. Keep this page open.</small></div><h3>Subject goals</h3>" + field("subject13", "Subject or goal") + field("goal13", "Target minutes", 100, "number") + btn("goalAdd", "Add goal") + subjects().map((g, i) => '<div class="card">' + esc(g.label) + " · " + +g.done + " / " + +g.total + ' min<progress value="' + +g.done + '" max="' + +g.total + '"></progress>' + btn("study13:" + i, "Log 25 min") + btn("removeGoal:" + i, "Remove") + "</div>").join("") + "<h3>Study and exam plan</h3>" + field("hour13", "Preferred hour · 0 to 21", p().hour ?? 17, "number") + field("slots13", "Daily sessions · 1 to 5", p().blocks || 3, "number") + btn("plan13", "Generate around classes", "primary") + '<div id="sessions">' + timetable() + '</div><h3>Timetable suggestions</h3><div id="advice"></div><h3>Attendance forecast</h3>' + field("percent13", "Personal target %", p().target, "number") + btn("percentSave", "Calculate") + [...new Set(record().map((x2) => x2.course))].map((course) => {
        const rows = record().filter((x2) => x2.course === course), a = rows.filter((x2) => x2.present).length, r = attendancePlan(rows.length, a, p().target);
        return note(course + " · " + Math.round(a / rows.length * 100) + "% · " + (r.need ? isFinite(r.need) ? "Attend next " + r.need : "Target unreachable this term" : "Can miss " + r.miss) + " · after one absence " + Math.round(a / (rows.length + 1) * 100) + "%");
      }).join("") + note("Based only on your own records and target.") + "<h3>Seven-day report</h3>" + weekReport().map(([d, m2, t, r]) => note(d + " · " + m2 + " min · " + t + " tasks · " + r + "/100")).join("") + btn("reportWeek", "Save CSV");
      const classes = next().slice(0, 30), tips = [];
      classes.slice(1).forEach((b, i) => {
        const a = classes[i], gap2 = Math.floor((b.when - a.when) / 6e4) - (a.duration || 60);
        if (gap2 > 180) return;
        const path = runTrip(at2(a.place), at2(b.place)).paths[0], walk = path ? Math.ceil(length(path) / monitor.pace()) : Infinity;
        if (!isFinite(walk)) tips.push("Check the path between " + a.title + " and " + b.title);
        else if (gap2 < walk) tips.push("Allow " + (walk - gap2) + " more minutes between " + a.title + " and " + b.title);
        else if (gap2 - walk >= 30) tips.push("Fit a study block before " + b.title + " · " + (gap2 - walk) + " min free");
      });
      $2("advice").innerHTML = tips.map(note).join("") || note("No changes suggested for upcoming events.");
      tick();
    };
    actions.goalAdd = () => {
      const label = $2("subject13").value.trim();
      if (!label) throw Error("Enter a subject.");
      subjects().push({ label, total: Math.max(1, Math.min(1e4, +$2("goal13").value || 100)), done: 0 });
      save();
      open("learn13");
    };
    actions.study13 = (i) => {
      subjects()[i].done += 25;
      stats().focus += 25;
      save();
      open("learn13");
    };
    actions.removeGoal = (i) => {
      subjects().splice(i, 1);
      save();
      open("learn13");
    };
    actions.percentSave = () => {
      p().target = Math.max(1, Math.min(100, Math.round(+$2("percent13").value) || 75));
      save();
      open("learn13");
    };
    actions.plan13 = () => {
      p().hour = Math.min(21, Math.max(0, Math.floor(+$2("hour13").value)));
      p().blocks = Math.min(5, Math.max(1, Math.floor(+$2("slots13").value)));
      save();
      $2("sessions").innerHTML = timetable();
    };
    actions.reportWeek = () => download("Atlas-week.csv", "Date,Minutes,Tasks,Score\n" + weekReport().map((x) => x.join(",")).join("\n"), "text/csv");
    const done = actions.taskDone;
    actions.taskDone = (i) => {
      if (suite().tasks?.[i]) stats().tasks++;
      done(i);
    };
    actions.cycle13 = () => {
      p().cycle = { work: true, round: 1, until: Date.now() + 15e5 };
      save();
      tick();
    };
    actions.stop13 = () => {
      delete p().cycle;
      save();
      tick();
    };
    function tick() {
      const t = p().cycle;
      if (t && t.until <= Date.now()) {
        if (t.work) {
          stats().focus += 25;
          t.work = false;
          t.until = Date.now() + (t.round === 4 ? 15 : 5) * 6e4;
        } else if (t.round === 4) delete p().cycle;
        else {
          t.work = true;
          t.round++;
          t.until = Date.now() + 15e5;
        }
        save();
      }
      const out = $2("pom13"), m2 = t && Math.ceil((t.until - Date.now()) / 1e3);
      if (out) out.textContent = t && p().cycle ? (t.work ? "Focus" : "Break") + " · " + t.round + "/4 · " + Math.floor(m2 / 60) + ":" + String(m2 % 60).padStart(2, "0") : "Pomodoro";
    }
    setInterval(tick, 1e3);
    const visits = () => user().activity?.visits || {};
    const known = () => places.filter((x) => visits()[x.id]);
    function streak() {
      let d = /* @__PURE__ */ new Date(), n = 0;
      while (user().activity?.days?.[day(d)] > 0 && n < 3650) {
        n++;
        d.setDate(d.getDate() - 1);
      }
      return n;
    }
    const shuffled = (list) => {
      const copy = [...list];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    const quests = () => {
      var _a;
      return (_a = pref()).quest ?? (_a.quest = { goal: 750, hunt: [], missions: [], correct: 0 });
    };
    let question;
    pages.quest13 = (c) => {
      const q = quests(), n = known().length, metres = user().activity?.days?.[today()] || 0;
      const badges = [n >= 1 && "First visit", n >= 5 && "Explorer", n >= 15 && "Pathfinder", n === places.length && "Campus complete", streak() >= 3 && "Three-day streak", q.correct >= 5 && "Quiz expert"].filter(Boolean);
      c.innerHTML = "<h3>Digital passport · " + n + " / " + places.length + '</h3><progress max="' + places.length + '" value="' + n + '"></progress>' + note(badges.join(" · ") || "Confirm a live arrival for your first stamp.") + known().map((x) => btn("go:" + x.id, "✓ " + name(x))).join("") + "<h3>Walking challenge</h3>" + note(metres + " m today · " + streak() + " consecutive days") + '<progress max="' + +q.goal + '" value="' + +metres + '"></progress>' + field("walkGoal", "Daily metres", q.goal, "number") + btn("dailyGoal", "Set goal") + "<h3>Treasure hunt</h3>" + note("Visit the three suggested public landmarks. Check campus access first.") + btn("hunt13", "Generate hunt") + q.hunt.map((id) => btn("go:" + id, (visits()[id] > (q.before?.[id] || 0) ? "✓ " : "") + name(at2(id)))).join("") + "<h3>Virtual orientation</h3>" + [8, 21, 3, 35, 4].map((id) => btn("mission13:" + id, (q.missions.includes(id) ? "✓ " : "") + "Find " + name(at2(id)))).join("") + "<h3>Campus quiz · " + +q.correct + " correct</h3>" + btn("askQuiz", "New question") + '<div id="answers"></div><h3>Most visited</h3>' + known().sort((a, b) => visits()[b.id] - visits()[a.id]).map((x, i) => note(i + 1 + ". " + name(x) + " · " + visits()[x.id])).join("") + btn("award13", "Personal certificate PDF") + note("Personal activity only. This is not an official college credential.");
    };
    actions.dailyGoal = () => {
      quests().goal = Math.min(5e4, Math.max(100, Math.round(+$2("walkGoal").value) || 750));
      save();
      open("quest13");
    };
    actions.hunt13 = () => {
      quests().hunt = shuffled([35, 27, 5, 2, 6, 16, 4, 32, 33]).slice(0, 3);
      quests().before = { ...visits() };
      save();
      open("quest13");
    };
    actions.mission13 = (id) => {
      if (!quests().missions.includes(+id)) quests().missions.push(+id);
      save();
      actions.go13(id);
    };
    actions.askQuiz = () => {
      const k = shuffled(["gate", "building", "parking", "sports", "park", "fountain"])[0];
      question = shuffled(places.filter((x) => x.kind === k))[0];
      $2("answers").innerHTML = note("Which is mapped as " + k + "?") + shuffled([question, ...shuffled(places.filter((x) => x.kind !== k)).slice(0, 3)]).map((x) => btn("answerQuiz:" + x.id, name(x))).join("");
    };
    actions.answerQuiz = (id) => {
      if (!question) return;
      if (question.id == id) {
        quests().correct++;
        save();
        open("quest13");
        notice("Correct!");
      } else $2("answers").innerHTML = note("Answer · " + name(question));
      question = null;
    };
    actions.award13 = () => {
      if (!known().length && !quests().missions.length) return notice("Complete an orientation mission first.");
      const canvas = document.createElement("canvas");
      schematic(canvas, []);
      diagramPDF(canvas, "Personal exploration · " + (user().profile || "Campus visitor"), today() + " · " + known().length + " stops · " + quests().missions.length + " virtual visits · Unofficial", download);
    };
  }

  // explore-campus/navigation/outdoor.mjs
  function gpsSummary(points) {
    const samples = points.filter((x) => Number.isFinite(x.accuracy));
    const weak = samples.filter((x) => x.accuracy > 25);
    const cells = /* @__PURE__ */ new Map();
    for (const { p } of weak) {
      const key2 = p.map((v) => Math.round(v / 30)).join(",");
      cells.set(key2, (cells.get(key2) || 0) + 1);
    }
    const mean = samples.reduce((a, x) => a + x.accuracy, 0) / (samples.length || 1);
    const spread = Math.sqrt(samples.reduce((a, x) => a + (x.accuracy - mean) ** 2, 0) / (samples.length || 1));
    return { score: samples.length ? Math.max(0, Math.round(100 - mean - 1.5 * spread)) : null, weak: [...cells].filter(([, n]) => n >= 3).map(([k, n]) => ({ p: k.split(",").map((x) => 30 * +x), n })) };
  }
  function parseTrack(text, data) {
    if (text.length > 25e5) throw Error("Select a smaller track.");
    const obj = new DOMParser().parseFromString(text, "application/xml");
    const nodes = [...obj.querySelectorAll("trkpt,rtept")];
    if (obj.querySelector("parsererror") || nodes.length < 2 || nodes.length > 5e3) throw Error("Select a GPX track with 2–5,000 points.");
    return nodes.map((n) => {
      const p = local(+n.getAttribute("lat"), +n.getAttribute("lon"));
      if (!inside(p, perimeterOf(data))) throw Error("Track contains points outside campus.");
      return { p };
    });
  }
  function outdoor(ctx) {
    const { api, pages, actions, save, at: at2, sel, field, picker, note, check: check2, btn, open, close, notice, download, diagram, schematic, $: $2, pref } = ctx;
    const { s, data, places, state, name, map } = api;
    const trail = api.field.state.trail;
    let samples = [], imported = [], previous, zone = null, edge = null, near = null, lastSample = 0, stopped = 0, run = null, checkpointList = [], paused = false, lastBuzz = false, leaving = 0;
    const anchor = (p) => approach(p, edges(data.lines)).point;
    const message = document.createElement("div");
    message.id = "nudge13";
    message.hidden = true;
    message.setAttribute("role", "status");
    const hud = document.createElement("section");
    hud.id = "hud13";
    hud.hidden = true;
    hud.innerHTML = '<canvas id="inset13" width="360" height="210" aria-label="Live route overview"></canvas><div><b id="arrow13"></b><span id="land13"></span><button id="mark13">Add checkpoint</button></div>';
    document.body.append(message, hud);
    const inform = (text) => {
      message.textContent = text;
      message.hidden = false;
      clearTimeout(leaving);
      leaving = setTimeout(() => message.hidden = true, 5500);
    };
    function update() {
      s.v13 = pref();
      $2("turn").setAttribute("aria-live", pref().reader ? "polite" : "off");
      $2("turn").setAttribute("aria-atomic", "true");
      document.body.classList.toggle("reader13", !!pref().reader);
    }
    function boundary(p, accuracy) {
      if (!pref().boundary || accuracy > 20) return;
      const ring = perimeterOf(data);
      if (snap(p, edges([[...ring, ring[0]]])).d < accuracy) return;
      const b = inside(p, ring);
      if (edge !== null && b !== edge) inform(b ? "Entering campus" : "Leaving campus");
      edge = b;
    }
    function forget() {
      samples = [];
      imported = [];
      previous = zone = edge = near = run = null;
      checkpointList = [];
      lastSample = stopped = 0;
      message.hidden = hud.hidden = true;
      trail.length = 0;
    }
    function expire() {
      const ttl = (pref().expiry || 30) * 6e4;
      const cutoff = Date.now() - ttl;
      while (samples.length && samples[0].time < cutoff) samples.shift();
      if (pref().record) while (trail.length && trail[0].time < cutoff) trail.shift();
      if (previous?.time < cutoff) previous = null;
      if (imported.length && imported[0].loaded < cutoff) imported = [];
      if (checkpointList.some((x) => x.sourceTime < cutoff)) {
        checkpointList = checkpointList.filter((x) => x.sourceTime == null || x.sourceTime >= cutoff);
        $2("returns")?.remove();
      }
      if (run && Date.now() - run.start > ttl && !state().active) run = null;
    }
    setInterval(expire, 15e3);
    function observe(p, time, accuracy) {
      const o = pref(), delta = previous ? (time - previous.time) / 1e3 : 0;
      if (delta < 0) return;
      const d = previous ? dist(p, previous.p) : 0;
      const ok = previous && delta > 0 && delta < 30 && accuracy <= 25 && previous.accuracy <= 25 && d / delta < 20;
      const speed = ok ? d / delta : 0;
      if (o.record && time - lastSample >= (o.interval || 1) * 1e3) {
        samples.push({ p, time, accuracy, speed });
        lastSample = time;
        if (samples.length > 5e3) samples.shift();
      }
      if (accuracy <= 20) {
        if (o.fence && at2(o.fence)) {
          const gap2 = dist(p, anchor(at2(o.fence))), r = o.radius || 35;
          if (Math.abs(gap2 - r) > accuracy) {
            const now = gap2 < r;
            if (zone !== now && (now || zone !== null)) inform((now ? "Entered " : "Left ") + name(at2(o.fence)) + " zone");
            zone = now;
          }
        }
        if (o.proximity) {
          const b = places.filter((x) => x.kind === "building").map((x) => [x, dist(p, anchor(x))]).sort((a, b2) => a[1] - b2[1])[0];
          if (b[1] < 23 && b[0].id !== near) {
            inform("Nearby · " + name(b[0]));
            near = b[0].id;
          }
          if (b[1] > 35) near = null;
        }
      }
      if (run && state().active && !s.paused) {
        if (ok) {
          if (speed > 0.45 && clearLine(previous.p, p, data)) run.metres += d;
          if (speed < 0.45) {
            stopped += delta;
            if (stopped > 20 && !paused) {
              paused = true;
              run.breaks++;
              if (o.assist) inform("Walking break detected");
            }
            if (paused) run.rest += delta;
          } else {
            stopped = 0;
            paused = false;
          }
        }
        if (o.tilt && state().view3 && ok && !s.reduced) api.twin()?.speedTilt(speed);
        if (accuracy <= 15 && s.dest) {
          const gap2 = dist(p, s.path?.at(-1) || anchor(s.dest));
          if (gap2 < 25 && !lastBuzz && o.pulse) {
            navigator.vibrate?.([90, 70, 90, 70, 260]);
            lastBuzz = true;
          }
          if (gap2 > 40) lastBuzz = false;
        }
        for (const item of checkpointList) if (!item.done && accuracy <= 12 && dist(item.p, p) < 12 && clearLine(p, item.p, data)) {
          item.done = true;
          inform("Checkpoint reached · " + item.label);
        }
      }
      previous = { p, time, accuracy };
      expire();
    }
    function start2() {
      run = { start: Date.now(), metres: 0, breaks: 0, rest: 0, mode: state().mode, target: s.dest?.id, detours: 0 };
      stopped = 0;
      paused = lastBuzz = false;
      for (const item of checkpointList) item.done = false;
    }
    function finish() {
      const ended = run;
      queueMicrotask(() => {
        if (run === ended && !state().active) summary();
      });
    }
    function summary() {
      if (!run || run.end) return;
      run.end = Date.now();
      run.points = checkpointList.filter((x) => x.done).length;
      if (pref().assist) inform("Session · " + Math.round(run.metres) + " m · " + run.breaks + " breaks");
    }
    function off() {
      if (run) run.detours++;
      if (pref().assist) inform("Route changed · check the next junction or choose a manual start in Directions.");
    }
    function step(done, next) {
      const o = pref();
      hud.hidden = !o.assist || !state().active || s.paused || !s.path;
      if (hud.hidden) return;
      const pos = along(s.path, done), n = next?.[0] ?? length(s.path), dest = along(s.path, n), gap2 = Math.max(0, n - done);
      const canvas = $2("inset13"), pen = canvas.getContext("2d");
      const zoom = gap2 < 45 ? 2.25 : 0.87;
      const xy2 = (p) => [180 + (p[0] - pos[0]) * zoom, 105 + (p[1] - pos[1]) * zoom];
      pen.fillStyle = "#e0f2eb";
      pen.fillRect(0, 0, 360, 210);
      function line(a, col, w) {
        pen.beginPath();
        for (const p of a) pen.lineTo(...xy2(p));
        pen.strokeStyle = col;
        pen.lineWidth = w;
        pen.lineJoin = "round";
        pen.stroke();
      }
      for (const path of data.lines) line(path, "#9db2b8", 6);
      line(s.path, "white", 13);
      line(s.path, "#0067c9", 8);
      for (const [pt2, r, color] of [[dest, 8, "#d97c18"], [pos, 10, "#004242"]]) {
        pen.beginPath();
        pen.arc(...xy2(pt2), r, 0, 7);
        pen.fillStyle = color;
        pen.fill();
      }
      const nearest = places.map((x) => [x, dist(dest, anchor(x))]).sort((a, b) => a[1] - b[1])[0];
      $2("arrow13").textContent = ({ Left: "↰", Right: "↱", "Park and walk": "P → 🚶" }[next?.[1]] || "↑") + " " + Math.round(gap2) + " m";
      $2("land13").textContent = "Near " + name(nearest[0]);
      if (o.reader) hud.setAttribute("aria-label", $2("arrow13").textContent + " " + $2("land13").textContent);
    }
    function addPoint(p, label) {
      if (!p) return;
      checkpointList.push({ p: [...p], label, done: false });
      inform("Added · " + label);
    }
    $2("mark13").onclick = () => {
      if (s.path) addPoint(along(s.path, Math.min(length(s.path), state().progress + 50)), "Next 50 m");
    };
    function ret(pt2) {
      if (!pt2) return notice("A saved point is required.");
      close();
      api.pinAt(pt2);
    }
    const format = (p) => gps(p).map((v) => v.toFixed(6)).join(", ");
    pages.field13 = (c) => {
      expire();
      const o = pref(), g = gpsSummary(samples);
      const pt2 = s.loc || samples.at(-1)?.p;
      c.innerHTML = note("Use 2D or 3D guidance for the live inset. Alerts require this page open and GPS enabled.") + btn("gpsOn", "Enable GPS") + check2("assist", "Mini-map, junction previews and break alerts", o.assist) + check2("pulse", "Vibrate near destination", o.pulse) + check2("tilt", "Tilt 3D camera with speed", o.tilt) + check2("adaptive", "Adaptive voice cues", o.adaptive) + field("arrival13", "Arrival radius · 3–15 metres", o.arrival || 5, "number") + check2("proximity", "Building alerts", o.proximity) + check2("boundary", "Campus entry and exit alerts", o.boundary) + sel("fence", [[0, "Off"], ...places.map((p) => [p.id, name(p)])], o.fence || 0, "Personal zone") + field("radius", "Zone radius · 20–250 m", o.radius || 40, "number") + check2("record", "Record location samples in memory", o.record) + sel("interval", [[1, "1 second"], [5, "5 seconds"], [15, "15 seconds"]], o.interval || 1, "Minimum recording interval") + sel("expiry", [[5, "5 min"], [30, "30 min"], [120, "2 hours"]], o.expiry || 30, "Erase samples after") + note("The browser controls hardware sampling. Recording is separate from the location trail. Exported files contain coordinates.") + btn("apply13", "Save alerts and privacy", "primary") + "<h3>GPS history</h3>" + note(samples.length + " fixes · stability " + (g.score == null ? "—" : g.score + "/100") + " · lower accuracy and higher variation reduce the score.") + '<canvas id="quality13" width="620" height="200"></canvas>' + note("Blue · accuracy radius in m. Gold · speed in km/h. Each line uses its own scale.") + note("Possible weak areas · at least three fixes worse than 25 m") + g.weak.map((q) => note(format(q.p) + " · " + q.n + " samples")).join("") + btn("trackOut", "Export GPX") + '<label>Import GPX<input id="importTrack" type="file" accept=".gpx"></label>' + diagram + btn("rewind13", "Reverse breadcrumbs") + btn("back13", "Route to last recorded point") + btn("clear13", "Clear GPS history") + "<h3>Coordinates</h3>" + note(pt2 ? format(pt2) : "No current reading") + btn("copy13", "Copy coordinates") + field("lat13", "Latitude", pt2 ? gps(pt2)[0].toFixed(7) : "") + field("lon13", "Longitude", pt2 ? gps(pt2)[1].toFixed(7) : "") + btn("local13", "Convert to campus metres") + field("east13", "East · metres") + field("south13", "South · metres") + btn("geo13", "Convert to GPS") + btn("pin13", "Navigate to coordinates") + "<h3>Trip checkpoints</h3>" + picker("check13", 8) + btn("add13", "Add checkpoint") + btn("erase13", "Clear checkpoints") + checkpointList.map((x) => note((x.done ? "✓ " : "○ ") + x.label)).join("") + "<h3>Latest live trip</h3>" + note(run ? Math.round(run.metres) + " m · " + Math.round(((run.end || Date.now()) - run.start) / 1e3) + " s · " + run.breaks + " breaks · " + Math.round(run.rest) + " s resting · " + run.detours + " reroutes · " + checkpointList.filter((x) => x.done).length + " checkpoints" : "Start a live trip for a summary.");
      const pen = $2("quality13").getContext("2d");
      for (const [k, color] of [["accuracy", "#6bbdff"], ["speed", "#ffd75c"]]) {
        const a = samples.slice(-180).map((t) => t[k] * (k === "speed" ? 3.6 : 1)), max = Math.max(1, ...a);
        pen.strokeStyle = pen.fillStyle = color;
        pen.lineWidth = 3;
        pen.beginPath();
        a.forEach((v, i) => pen.lineTo(15 + 590 * i / Math.max(1, a.length - 1), 185 - 138 * v / max));
        pen.stroke();
        pen.font = "18px system-ui";
        pen.fillText(k + " max " + max.toFixed(1), k === "speed" ? 330 : 14, 26);
      }
      const paint = () => {
        const seq = imported.length ? imported : samples;
        schematic($2("scheme"), seq.length > 1 ? [seq.map((x) => x.p)] : [], seq.at(-1)?.p);
      };
      paint();
      $2("importTrack").onchange = async (e) => {
        try {
          const file = e.target.files[0];
          if (!file || file.size > 25e5) throw Error("Use a GPX below 2.5 MB.");
          imported = parseTrack(await file.text(), data);
          for (const item of imported) item.loaded = Date.now();
          paint();
          notice(imported.length + " points loaded");
        } catch (e2) {
          notice(e2.message);
        }
      };
    };
    actions.apply13 = () => {
      const o = pref();
      for (const k of ["assist", "pulse", "tilt", "adaptive", "record", "proximity", "boundary"]) o[k] = $2(k).checked;
      for (const k of ["interval", "expiry", "fence"]) o[k] = +$2(k).value;
      o.radius = Math.max(20, Math.min(250, +$2("radius").value || 40));
      o.arrival = Math.max(3, Math.min(15, +$2("arrival13").value || 5));
      if (!o.record) samples = [];
      zone = edge = null;
      save();
      update();
      expire();
      open("field13");
      notice("Saved");
    };
    actions.add13 = () => {
      const p = at2($2("check13").value);
      addPoint(anchor(p), name(p));
      open("field13");
    };
    actions.erase13 = () => {
      checkpointList = [];
      open("field13");
    };
    actions.clear13 = () => {
      forget();
      open("field13");
      map.draw();
    };
    actions.trackOut = () => {
      if (samples.length < 2) throw Error("Record at least two points.");
      download("SIET-track.gpx", routeGPX(samples.map((t) => t.p)), "application/gpx+xml");
    };
    actions.copy13 = async () => {
      const pt2 = s.loc || samples.at(-1)?.p;
      if (!pt2) throw Error("No reading");
      await navigator.clipboard.writeText(format(pt2));
      notice("Copied");
    };
    const point = () => {
      const p = local(+$2("lat13").value, +$2("lon13").value);
      if (!inside(p, perimeterOf(data))) throw Error("Outside campus");
      return p;
    };
    actions.local13 = () => {
      const [x, y] = point();
      $2("east13").value = x.toFixed(2);
      $2("south13").value = y.toFixed(2);
    };
    actions.geo13 = () => {
      const p = [+$2("east13").value, +$2("south13").value];
      if (!inside(p, perimeterOf(data))) throw Error("Outside campus");
      const [lat, lon] = gps(p);
      $2("lat13").value = lat.toFixed(7);
      $2("lon13").value = lon.toFixed(7);
    };
    actions.pin13 = () => ret(point());
    actions.back13 = () => ret(samples.at(-1)?.p);
    actions.rewind13 = () => {
      const seq = (imported.length ? imported : samples).slice().reverse();
      if (seq.length < 2) throw Error("Record or import a trail first.");
      schematic($2("scheme"), [seq.map((x) => x.p)], seq[0].p);
      checkpointList = seq.filter((_, i) => i > 0 && (i === seq.length - 1 || i % Math.ceil(seq.length / 12) === 0)).map((q, i) => ({ p: q.p, sourceTime: q.loaded ?? q.time, label: "Return " + (i + 1), done: false }));
      $2("returns")?.remove();
      $2("scheme").insertAdjacentHTML("afterend", '<div id="returns">' + checkpointList.map((x, i) => btn("crumb:" + i, x.label + " · " + format(x.p))).join("") + "</div>");
      notice("Select a return point. Routes recalculate on mapped paths only.");
    };
    actions.crumb = (i) => ret(checkpointList[i].p);
    update();
    return { observe, boundary, step, start: start2, finish, off, forget, update };
  }

  // explore-campus/tools/next.mjs
  function soundKey(s) {
    return String(s).toLowerCase().replace(/ph/g, "f").replace(/[cq]/g, "k").replace(/z/g, "s").replace(/sh/g, "s").replace(/([a-z])\1+/g, "$1").replace(/[aeiouyh\W]/g, "");
  }
  function directoryMatch(places, text) {
    const clean = (s) => String(s || "").normalize("NFKC").trim().toLowerCase();
    const q = clean(text).replace(/^(where is |how to reach |go to |take me to |show |find |ನನ್ನ |मुझे )/, "").replace(/[?.!]/g, "").trim();
    if (!q) return [];
    const words = q.split(/\s+/).filter((w) => !["the", "to", "from", "college", "ಗೆ", "ಎಲ್ಲಿ", "कहाँ", "है", "तक", "में"].includes(w));
    const fuzzy = closeNames(places, q);
    return places.map((p) => {
      const fields = [p.name, p.kn, p.hindi, p.alias].map(clean);
      const key2 = soundKey(q);
      const exact = fields.includes(q);
      let count = words.filter((w) => fields.some((n) => n.includes(w))).length;
      let score = exact ? 100 : fields.some((n) => n.startsWith(q)) ? 95 : fields.some((n) => n.includes(q)) ? 88 : words.length && count === words.length ? 84 : fuzzy.includes(p) ? 77 : key2.length >= 3 && fields.some((n) => n.split(" ").some((t) => soundKey(t) === key2)) ? 70 : 0;
      return { p, score };
    }).filter((x) => x.score).sort((a, b) => b.score - a.score);
  }
  function nextTools(ctx) {
    const { api, user, pages, actions, links, save, open, close, notice, btn, field, picker, note, sel, schematic, download, at: at2, clean } = ctx;
    const { s, places, data, esc, name, photoURL, map, state } = api;
    const $2 = (id) => document.getElementById(id), pref = () => {
      var _a;
      return (_a = user()).v13 ?? (_a.v13 = {});
    };
    const check2 = (k, l, v) => '<label><input type="checkbox" id="' + k + '" ' + (v ? "checked" : "") + "> " + l + "</label>";
    const sub = { ...ctx, $: $2, pref, check: check2 };
    const names = { guide13: "Ask Atlas", field13: "GPS & checkpoints", scene13: "Scene studio", learn13: "Study planner", quest13: "Campus passport", test13: "System checks" };
    for (const [k, v] of Object.entries(names)) links[k] = [v, v, v];
    const controls = outdoor(sub);
    learning(sub);
    const home = () => '<h3>Quick tools</h3><div class="v13tiles">' + Object.entries(names).map(([k, v]) => btn(k, v)).join("") + "</div>";
    let last = null, conversation = [], recorder, pathFrame;
    const point = (p) => approach(p, edges(data.lines)).point;
    const shortcuts = () => {
      var _a;
      return (_a = pref()).shortcuts ?? (_a.shortcuts = []);
    };
    actions.go13 = (id) => {
      close();
      api.choose(at2(id));
    };
    function paintConversation() {
      $2("history13").innerHTML = conversation.slice(-4).map(([question, reply]) => '<div class="card"><b>' + esc(question) + "</b>" + note(reply) + "</div>").join("");
    }
    function answer() {
      const query = $2("question13").value.trim(), lower = query.toLowerCase();
      const box = $2("results13");
      if (!query) return;
      box.innerHTML = "";
      const parts = query.replace(/^from\s+/i, "").split(/\s+(?:to|then|via|next|and then|ನಂತರ|से|फिर)\s+|→|,|\/|>/i).map((x) => x.trim()).filter(Boolean);
      const match = (t) => at2(shortcuts().find((x) => x.label === t.toLowerCase())?.id) || directoryMatch(places, t)[0]?.p;
      let reply = "";
      const seq = parts.map(match);
      if (parts.length > 1 && seq.every(Boolean)) {
        const ids = seq.map((p) => p.id);
        reply = seq.map(name).join(" → ");
        box.innerHTML = btn("multi13:" + ids.join("-"), "Plan these stops", "primary");
        last = seq.at(-1);
      } else if (last && /^(how far|directions|near it|what is near|nearby|show it|photos|what about it|where is it|distance)/.test(lower)) {
        const a = state().origin || at2(32);
        if (lower.includes("near")) {
          const list = places.filter((p) => p !== last).sort((a2, b) => dist(point(a2), point(last)) - dist(point(b), point(last))).slice(0, 4);
          reply = "Near " + name(last) + " by straight-line distance";
          box.innerHTML = list.map((p) => btn("go13:" + p.id, name(p))).join("");
        } else {
          const path = api.runTrip(a, last).paths[0];
          const metres = path && edges([path]).reduce((sum, [a2, b]) => sum + dist(a2, b), 0);
          reply = name(last) + " · " + (path ? Math.round(metres) + " m walking from " + (a.id ? name(a) : "current start") : "Select a connected start");
          box.innerHTML = btn("go13:" + last.id, "Open " + name(last)) + (lower.includes("photo") ? last.photos.map((n) => '<img width="140" alt="Campus" src="' + esc(photoURL(n)) + '">').join("") : "");
        }
      } else {
        const results = directoryMatch(places, query), origin = state().origin || at2(32), pos = Array.isArray(origin) ? origin : point(origin);
        if (seq[0] && !results.some((x) => x.p === seq[0])) results.unshift({ p: seq[0], score: 100 });
        results.forEach((x) => x.distance = dist(point(x.p), pos));
        if ($2("sort13").value === "distance") results.sort((a, b) => a.distance - b.distance);
        last = results[0]?.p || last;
        reply = results.length ? name(results[0].p) + " · " + (results[0].p.description || results[0].p.kind) + " · straight-line distances from " + (origin.id ? name(origin) : "current start") : "Try “Engineering to Hospital”, “Canteen” or “Nearby” after selecting a place.";
        box.innerHTML = results.slice(0, 8).map((x) => btn("go13:" + x.p.id, name(x.p) + " · " + Math.round(x.distance) + " m · " + x.score + "/100 match", "item")).join("");
      }
      conversation.push([query, reply]);
      conversation = conversation.slice(-8);
      paintConversation();
    }
    actions.multi13 = (arg) => {
      const ids = arg.split("-").map(Number);
      if (ids.length > 13) throw Error("Up to 12 stops.");
      ctx.stops(ids);
    };
    pages.guide13 = (c) => {
      c.innerHTML = note("Offline directory assistant · Ask about a place, then try “How far?”, “Nearby” or a sequence like “Engineering to MBA to Hospital”.") + '<div id="history13"></div>' + field("question13", "Place or route") + sel("sort13", [["rank", "Relevance"], ["distance", "Distance"]], "rank") + btn("answer13", "Ask", "primary") + btn("voice13", "Speak") + btn("ask", "Classic search") + '<div id="results13"></div><h3>Photo match</h3>' + note("Local visual similarity against campus photos. Check suggested matches. No image is uploaded.") + '<input type="file" accept="image/*" id="matchPhoto"><div id="image13"></div><h3>Voice shortcuts</h3>' + field("phrase13", "Phrase") + picker("speechPlace", 8) + btn("phraseSave", "Save shortcut") + shortcuts().map((x, i) => btn("deletePhrase:" + i, x.label + " ×")).join("") + note("Speech support varies. Your browser may send voice to its recognition service.");
      paintConversation();
      $2("question13").onkeydown = (e) => {
        if (e.key === "Enter") answer();
      };
      $2("sort13").onchange = answer;
      $2("matchPhoto").onchange = async (e) => {
        const out = $2("image13");
        out.textContent = "Comparing images…";
        try {
          const f = e.target.files[0];
          if (!f || f.size > 1e7) throw Error("Choose an image under 10 MB.");
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 16;
          const pen = canvas.getContext("2d", { willReadFrequently: true });
          const vector = (img) => {
            pen.clearRect(0, 0, 16, 16);
            pen.drawImage(img, 0, 0, 16, 16);
            return pen.getImageData(0, 0, 16, 16).data;
          };
          const probe = await createImageBitmap(f), vec = vector(probe);
          probe.close();
          const scored = [];
          for (let n = 1; n <= 25 && out.isConnected; n++) if (n !== 11 && n !== 24) {
            const img = new Image();
            img.src = photoURL(n);
            await img.decode();
            const pixels = vector(img);
            scored.push({ n, cost: pixels.reduce((sum, v, i) => sum + (v - vec[i]) ** 2, 0) });
          }
          out.innerHTML = scored.sort((a, b) => a.cost - b.cost).slice(0, 4).map(({ n }) => '<div class="card"><img width="110" src="' + esc(photoURL(n)) + '" alt="Reference ' + n + '">' + (places.filter((p) => p.photos.includes(n)).map((p) => btn("go13:" + p.id, name(p))).join("") || "Unlabelled reference " + n) + "</div>").join("");
        } catch (e2) {
          out.textContent = e2.message;
        }
      };
    };
    actions.answer13 = answer;
    actions.phraseSave = () => {
      const label = $2("phrase13").value.toLowerCase().trim();
      if (!label) return;
      shortcuts().unshift({ label, id: +$2("speechPlace").value });
      save();
      open("guide13");
    };
    actions.deletePhrase = (i) => {
      shortcuts().splice(+i, 1);
      save();
      open("guide13");
    };
    actions.voice13 = () => {
      const Voice = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Voice) throw Error("Type a request. Voice unavailable.");
      const v = new Voice();
      v.lang = api.languageCode() + "-IN";
      v.onresult = (e) => {
        if ($2("question13")) {
          $2("question13").value = e.results[0][0].transcript;
          answer();
        }
      };
      v.onerror = () => notice("Voice input unavailable");
      v.start();
      clean(() => v.abort());
    };
    function three() {
      const t = api.twin();
      if (!t) throw Error("WebGL unavailable. Explore the 2D campus instead.");
      return t;
    }
    const lens = () => {
      var _a;
      return (_a = pref()).frames ?? (_a.frames = []);
    };
    pages.scene13 = (c) => {
      const o = pref();
      c.innerHTML = btn("explore", "Camera modes") + btn("display", "Simulation settings") + sel("season13", ["Evergreen", "Dry", "Monsoon", "Autumn"].map((x) => [x, x]), o.season || "Evergreen", "Foliage") + sel("crowd13", [[0, "Off"], [2, "Quiet"], [4, "Normal"], [8, "Busy"]], o.crowd ?? 4, "Simulated walkers") + check2("fog", "Layered ground fog", o.fog) + check2("wind", "Gusts and moving cloud shadows", o.wind) + check2("wild", "Birds and butterflies", o.wild) + check2("puddles", "Reflective puddles", o.puddles) + check2("progressive", "Load distant building detail progressively", o.progressive) + check2("split", "2D and 3D side by side", o.split) + '<label>Field of view<input type="range" min="30" max="90" id="fov13" value="' + (+o.fov || 47) + '"></label>' + btn("style13", "Apply in 3D", "primary") + btn("mini13", "Miniature campus") + btn("photo13", "Photo mode") + "<h3>Camera timeline</h3>" + note(lens().length + " views. Frame a shot, save it, then move the camera and save another. Use aerial views.") + btn("frame13", "Add view") + btn("resetFrames", "Clear views") + btn("tour13", "Play timeline") + btn("capture13", "Export silent tour video");
    };
    const expand = () => {
      const t = three();
      close();
      s.reveal?.();
      if (!state().view3) api.view(true);
      t.resize();
      return t;
    };
    actions.style13 = () => {
      three();
      const o = pref();
      for (const k of ["fog", "wind", "wild", "puddles", "progressive", "split"]) o[k] = $2(k).checked;
      o.season = $2("season13").value;
      o.crowd = +$2("crowd13").value;
      o.fov = +$2("fov13").value;
      if (o.crowd) {
        user().prefs.traffic = true;
        s.traffic = true;
      }
      save();
      controls.update();
      expand();
      syncSplit();
      map.draw();
    };
    actions.mini13 = () => {
      const t = expand();
      t.lens(4, at2(8));
      s.miniature = true;
      map.draw();
    };
    actions.photo13 = () => {
      const t = expand();
      document.body.classList.add("photo13");
      const bar = document.createElement("div");
      bar.id = "photoBar";
      bar.innerHTML = '<input type="range" aria-label="Lens" min="30" max="90" value="' + (pref().fov || 47) + '"><button>Save PNG</button><button>Done</button>';
      document.body.append(bar);
      t.resize();
      bar.querySelector("input").oninput = (e) => {
        pref().fov = +e.target.value;
        map.draw();
      };
      bar.querySelector("button").onclick = () => t.snapshot();
      bar.lastChild.onclick = () => {
        bar.remove();
        document.body.classList.remove("photo13");
        save();
        t.resize();
      };
    };
    actions.frame13 = () => {
      const v = three().bookmark();
      if (v.ground || lens().length >= 24) throw Error("Use aerial views, up to 24.");
      lens().push(v);
      save();
      open("scene13");
    };
    actions.resetFrames = () => {
      pref().frames = [];
      save();
      open("scene13");
    };
    function play(capture) {
      if (lens().length < 2) throw Error("Save at least two views.");
      if (capture && (!window.MediaRecorder || !$2("world").captureStream)) throw Error("Video export is unavailable in this browser.");
      if (recorder) throw Error("Finish recording first.");
      const t = expand(), frames = lens().slice();
      cancelAnimationFrame(pathFrame);
      let track;
      if (capture) {
        const stream = $2("world").captureStream(24), chunks = [];
        track = stream.getVideoTracks()[0];
        const release = () => {
          stream.getTracks().forEach((track2) => track2.stop());
          recorder = null;
        };
        try {
          const current = recorder = new MediaRecorder(stream);
          current.ondataavailable = (e) => {
            if (e.data.size) chunks.push(e.data);
          };
          const failed = () => {
            if (!document.querySelector("dialog[open]") && !document.body.classList.contains("atHome")) {
              open("scene13");
              notice("Video recording failed. Try again with the 3D view open.");
            }
          };
          current.onerror = () => {
            current.onstop = null;
            release();
            failed();
          };
          current.onstop = () => {
            const type = current.mimeType || "video/webm";
            release();
            const video = new Blob(chunks, { type });
            if (video.size > 500) download("SIET-tour." + (type.includes("mp4") ? "mp4" : "webm"), video, type);
            else failed();
          };
          current.start();
        } catch (error) {
          release();
          throw error;
        }
      }
      let start2, draws = 0;
      function draw(time) {
        start2 ?? (start2 = time);
        const u = Math.min(capture ? draws++ / 3 : Infinity, Math.max(0, (time - start2) / 3e3)), i = Math.min(Math.floor(u), frames.length - 2), d = Math.min(1, u - i), k = d * d * (3 - 2 * d);
        const mix = (key2) => frames[i][key2].map((x, j) => x + (frames[i + 1][key2][j] - x) * k);
        t.recall({ target: mix("target"), eye: mix("eye") });
        track?.requestFrame?.();
        if (d < 1 && state().view3 && !document.body.classList.contains("atHome")) pathFrame = requestAnimationFrame(draw);
        else if (recorder?.state === "recording") {
          const current = recorder;
          pathFrame = requestAnimationFrame(() => setTimeout(() => {
            if (current.state === "recording") current.stop();
          }, 150));
        }
      }
      pathFrame = requestAnimationFrame(draw);
    }
    actions.tour13 = () => play(false);
    actions.capture13 = () => play(true);
    const mini = document.createElement("canvas");
    mini.id = "overview13";
    mini.hidden = true;
    mini.setAttribute("aria-label", "Select a place on the overview map");
    document.body.append(mini);
    function syncSplit() {
      const split = !!pref().split && state().view3 && !document.body.matches(".atHome,.photo13");
      if (split !== document.body.classList.contains("split13")) {
        document.body.classList.toggle("split13", split);
        api.twin()?.resize();
      }
      mini.hidden = !split && !s.miniature;
      if (!mini.hidden) schematic(mini, s.path ? [s.path] : [], s.position);
    }
    mini.onclick = (e) => {
      const r = mini.getBoundingClientRect(), q = [890 * (e.clientX - r.left) / r.width, 530 * (e.clientY - r.top) / r.height];
      const p = places.slice().sort((a, b) => dist(center(a), q) - dist(center(b), q))[0];
      s.miniature = false;
      syncSplit();
      api.choose(p);
    };
    setInterval(() => {
      syncSplit();
      if (!state().active || s.paused) $2("hud13").hidden = true;
    }, 650);
    pages.test13 = (c) => {
      c.innerHTML = check2("reader", "Screen-reader guidance mode", pref().reader) + btn("readerSave", "Apply") + btn("device", "Device diagnostics") + btn("run13", "Run self-tests", "primary") + btn("bench13", "Benchmark 3D") + note("Offline integrity checks the installed web page against its build digest. Downloaded files use embedded asset checks.") + '<div id="checks13" aria-live="polite"></div>';
    };
    actions.readerSave = () => {
      pref().reader = $2("reader").checked;
      controls.update();
      save();
      notice("Saved");
    };
    actions.run13 = async () => {
      const box = $2("checks13");
      box.textContent = "Checking…";
      const rows = [];
      const test = async (label, fn) => {
        try {
          rows.push([label, await fn() ? "Pass" : "Fail"]);
        } catch {
          rows.push([label, "Fail"]);
        }
      };
      await test("Two entrances", () => places.filter((x) => x.kind === "gate").length === 2 && checkGates(data));
      await test("Directory coverage", () => places.every((p) => campusGroups.some((x) => x[2].includes(p.id))));
      await test("Walk to Engineering", () => journey(data, at2(32), at2(8)).paths.length);
      await test("Photos", async () => {
        for (let i = 1; i <= 25; i++) if (![11, 24].includes(i)) {
          const img = new Image();
          img.src = photoURL(i);
          await img.decode();
        }
        return true;
      });
      if (window.caches && navigator.serviceWorker?.controller && api.pack) {
        await test("Offline page integrity", async () => {
          const root = new URL("./", location.href).href, prefix = "siet-pages:" + root + ":";
          const key2 = (await caches.keys()).find((x) => x.startsWith(prefix));
          if (!key2) return false;
          const res = await (await caches.open(key2)).match(root + "index.html");
          const h = await crypto.subtle.digest("SHA-256", await res.arrayBuffer());
          return Array.from(new Uint8Array(h), (n) => n.toString(16).padStart(2, "0")).join("") === key2.slice(prefix.length);
        });
      } else rows.push(["Installed site cache", "Unavailable"]);
      box.innerHTML = rows.map(([k, v]) => note(k + " · " + v)).join("");
    };
    actions.bench13 = () => {
      const t = expand();
      t.benchmark((fps) => {
        pref().quality = fps < 16 ? 0.65 : fps < 26 ? 0.82 : 1;
        save();
        t.resize();
        map.draw();
        open("test13");
        notice(fps + " rendered frames/s · " + Math.round(pref().quality * 100) + "% scale limit");
      });
    };
    return { ...controls, home, clear: () => {
      controls.forget();
      controls.update();
      last = null;
      conversation = [];
      s.miniature = false;
    } };
  }

  // explore-campus/tools/life.mjs
  function lifeDesk(ctx) {
    const { api, $: $2, pages, actions, settings, at: at2, btn, field, picker, note, notice, open, save, user, clean } = ctx;
    const { places, name, esc, s, monitor } = api;
    const stamp = (d) => localStamp(d).slice(0, 10);
    const today = () => stamp(/* @__PURE__ */ new Date());
    const notes = () => {
      var _a;
      return (_a = settings()).notes ?? (_a.notes = {});
    };
    const hour = () => (/* @__PURE__ */ new Date()).getHours();
    pages.notebook = (c) => {
      const id = s.dest?.id > 0 ? s.dest.id : 8;
      c.innerHTML = picker("myPlace", id, "Place") + '<div id="editNote"></div><h3>My directory</h3>' + Object.entries(notes()).filter(([k]) => at2(k)).map(([k, r]) => btn("go:" + k, (r.nick || name(at2(k))) + " · " + r.tags)).join("") + "<h3>Past searches</h3>" + btn("noSearch", "Clear searches") + (settings().searches || []).map((q, i) => btn("pastQuery:" + i, q)).join("");
      function show() {
        const r = notes()[$2("myPlace").value] || {};
        $2("editNote").innerHTML = field("nickname12", "Nickname", r.nick) + field("tags", "Search tags", r.tags) + '<label>Notes<textarea id="notepad" maxlength="1000">' + esc(r.text || "") + "</textarea></label>" + btn("writeNote", "Save place", "primary") + btn("deleteNote", "Remove");
      }
      $2("myPlace").onchange = show;
      show();
    };
    actions.writeNote = () => {
      notes()[$2("myPlace").value] = { nick: $2("nickname12").value.trim(), tags: $2("tags").value.trim(), text: $2("notepad").value.trim() };
      save();
      notice("Saved · search using the nickname or tags");
    };
    actions.deleteNote = () => {
      delete notes()[$2("myPlace").value];
      save();
      open("notebook");
    };
    actions.noSearch = () => {
      settings().searches = [];
      save();
      open("notebook");
    };
    actions.pastQuery = (i) => {
      ctx.close();
      api.searchText(settings().searches[i]);
    };
    const ask = pages.ask;
    pages.ask = (c) => {
      ask(c);
      const picks = (settings().visits || []).filter((v) => Math.abs(hour() - new Date(v.time).getHours()) <= 1);
      const unique = [...new Set(picks.map((v) => v.place))];
      const next = user().schedule.map((x) => ({ ...x, d: nextEntry(x) })).filter((x) => x.d > Date.now() && x.d - Date.now() < 72e5).sort((a, b) => a.d - b.d);
      const ids = [.../* @__PURE__ */ new Set([...next.map((x) => x.place), ...unique])].filter(at2).slice(0, 4);
      if (ids.length) c.insertAdjacentHTML("beforeend", "<h3>At this time of day</h3>" + ids.map((k) => btn("go:" + k, name(at2(k)))).join(""));
      $2("askText").setAttribute("list", "predict12");
      c.insertAdjacentHTML("beforeend", '<datalist id="predict12">' + places.map((p) => '<option value="' + esc(name(p)) + '"></option>').join("") + "</datalist>");
    };
    const duration = (a, b) => {
      if (a === b) return 0;
      const path = api.runTrip(a, b).paths[0];
      return path ? Math.ceil(length(path) / monitor.pace()) : Infinity;
    };
    const upcoming = () => user().schedule.map((x) => ({ ...x, d: nextEntry(x) })).sort((a, b) => a.d - b.d);
    pages.week = (c) => {
      c.innerHTML = btn("student", "Edit timetable") + field("weekOf", "Plan for", today(), "date") + picker("leave12", api.state().origin?.id || 32, "Walking from") + '<div id="daily"></div><div id="weekGrid"></div><div id="exams"></div>';
      function render() {
        const date = $2("weekOf").value;
        if (!date) return;
        const anchor = /* @__PURE__ */ new Date(date + "T00:00"), monday = new Date(anchor);
        monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
        const days = Array.from({ length: 7 }, (_, i) => {
          const d = new Date(monday);
          d.setDate(monday.getDate() + i);
          return d;
        });
        const classes = user().schedule.map((x) => ({ ...x, d: nextEntry(x, monday) })).filter((x) => days.some((d) => stamp(d) === stamp(x.d))).sort((a, b) => a.d - b.d);
        const times = [...new Set(classes.map((x) => x.time))].sort();
        $2("weekGrid").innerHTML = "<h3>Week of " + stamp(monday) + '</h3><div class="hscroll"><table><thead><tr><th>Time</th>' + days.map((d) => "<th>" + d.toLocaleDateString(void 0, { weekday: "short", day: "numeric" }) + "</th>").join("") + "</tr></thead><tbody>" + times.map((time) => "<tr><th>" + esc(time) + "</th>" + days.map((d) => "<td>" + classes.filter((x) => x.time === time && stamp(x.d) === stamp(d)).map((x) => btn("go:" + x.place, x.title)).join("") + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
        const selected = classes.filter((x) => stamp(x.d) === date);
        let prev = at2($2("leave12").value), end = date === today() ? Date.now() : +anchor;
        $2("daily").innerHTML = "<h3>Itinerary</h3>" + (selected.map((x) => {
          const dest = at2(x.place), mins = duration(prev, dest), late = Math.ceil((end + mins * 6e4 - x.d) / 6e4);
          const msg = !isFinite(mins) ? "No walking connection" : mins + " min walk · " + (date === today() && x.d < Date.now() ? "Past start" : late > 0 ? "May be " + late + " min late" : "Leave by " + new Date(+x.d - mins * 6e4).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
          const row = '<div class="card">' + esc(x.time + " · " + x.title) + note(msg) + btn("pair:" + prev.id + "-" + dest.id, name(prev) + " → " + name(dest)) + "</div>";
          prev = dest;
          end = Math.max(end, +x.d + (x.duration || 60) * 6e4);
          return row;
        }).join("") || note("No events on this date."));
      }
      const exams = () => {
        $2("exams").innerHTML = "<h3>Exam countdowns</h3>" + upcoming().filter((x) => x.type === "Exam" && x.d > Date.now()).map((x) => {
          const m2 = Math.ceil((x.d - Date.now()) / 6e4);
          return btn("go:" + x.place, x.title + " · " + Math.floor(m2 / 1440) + "d " + Math.floor(m2 % 1440 / 60) + "h " + m2 % 60 + "m");
        }).join("");
      };
      $2("leave12").onchange = $2("weekOf").onchange = render;
      render();
      exams();
      const timer = setInterval(exams, 3e4);
      clean(() => clearInterval(timer));
    };
    const tasks = () => {
      var _a;
      return (_a = settings()).tasks ?? (_a.tasks = []);
    };
    const marks = () => {
      var _a;
      return (_a = settings()).marks ?? (_a.marks = []);
    };
    pages.records = (c) => {
      let present = marks().filter((x) => x.present).length;
      c.innerHTML = "<h3>Tasks</h3>" + field("task12", "Assignment") + field("due12", "Deadline", "", "datetime-local") + btn("addTask", "Add reminder", "primary") + note("Reminders appear within one hour of the deadline while Atlas is open.") + tasks().map((x, i) => '<div class="card">' + esc(x.label) + note(new Date(x.due).toLocaleString()) + btn("taskDone:" + i, "Done") + "</div>").join("") + "<h3>My attendance · " + present + " / " + marks().length + (marks().length ? " · " + Math.round(100 * present / marks().length) + "%" : "") + "</h3>" + field("course", "Subject") + field("classDate", "Date", today(), "date") + btn("mark:1", "Present") + btn("mark:0", "Absent") + [...new Set(marks().map((x) => x.course))].map((k) => {
        let list = marks().filter((x) => x.course === k);
        return note(k + " · " + list.filter((x) => x.present).length + " / " + list.length);
      }).join("") + marks().map((x, i) => btn("removeMark:" + i, x.date + " · " + x.course + " · " + (x.present ? "Present" : "Absent") + " ×")).join("");
    };
    actions.mark = (k) => {
      const course = $2("course").value.trim(), date = $2("classDate").value;
      if (!course || !date) throw Error("Enter a course and date.");
      marks().unshift({ course, date, present: k === "1" });
      save();
      open("records");
    };
    actions.removeMark = (i) => {
      marks().splice(+i, 1);
      save();
      open("records");
    };
    actions.addTask = () => {
      const label = $2("task12").value.trim(), due = $2("due12").value;
      if (!label || !due) throw Error("Enter a task and time.");
      tasks().push({ label, due });
      save();
      open("records");
      tick();
    };
    actions.taskDone = (i) => {
      tasks().splice(+i, 1);
      save();
      open("records");
    };
    pages.focus = (c) => {
      c.innerHTML = '<output id="clock12" aria-live="off"></output>' + field("minutes12", "Study minutes", 25, "number") + btn("startClock", "Start", "primary") + btn("pauseClock", "Pause / resume") + btn("stopClock", "Reset") + note("Completed sessions · " + (settings().sessions || 0));
      tick();
    };
    actions.startClock = () => {
      settings().timer = { until: Date.now() + 6e4 * Math.max(1, Math.min(240, +$2("minutes12").value)) };
      save();
      tick();
    };
    actions.pauseClock = () => {
      const t = settings().timer;
      if (!t) return;
      if (t.until) {
        t.left = Math.max(0, t.until - Date.now());
        delete t.until;
      } else {
        t.until = Date.now() + t.left;
        delete t.left;
      }
      save();
      tick();
    };
    actions.stopClock = () => {
      delete settings().timer;
      save();
      tick();
    };
    function notify(label, tab) {
      const bar = $2("depart");
      if (!bar.hidden) return false;
      bar.hidden = false;
      bar.querySelector("button").textContent = label;
      bar.querySelector("button").onclick = () => {
        bar.hidden = true;
        open(tab);
      };
      bar.lastElementChild.onclick = () => bar.hidden = true;
      return true;
    }
    function tick() {
      if (document.hidden) return;
      const t = settings().timer, n = t ? Math.max(0, Math.ceil((t.left ?? t.until - Date.now()) / 1e3)) : 0;
      if ($2("clock12")) $2("clock12").textContent = t ? Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0") + (t.left != null ? " · Paused" : "") : "Ready";
      if (t && n <= 0 && notify("Study session complete", "focus")) {
        delete settings().timer;
        settings().sessions = (settings().sessions || 0) + 1;
        save();
      }
      const due = tasks().find((x) => !x.sent && new Date(x.due) - Date.now() <= 36e5);
      if (due && notify((new Date(due.due) < Date.now() ? "Overdue · " : "Due soon · ") + due.label, "records")) {
        due.sent = true;
        save();
      }
    }
    setInterval(tick, 1e3);
    pages.calendar = (c) => {
      c.innerHTML = field("month12", "Month", today().slice(0, 7), "month") + '<div id="monthGraph"></div>';
      function show() {
        const month = $2("month12").value;
        if (!month) return;
        const d = /* @__PURE__ */ new Date(month + "-01T12:00"), days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
        const list = Array.from({ length: days }, (_, i) => {
          const key2 = month + "-" + String(i + 1).padStart(2, "0");
          return { key: key2, m: monitorDays()[key2] || 0, visits: (settings().visits || []).filter((x) => stamp(new Date(x.time)) === key2) };
        });
        const max = Math.max(1, ...list.map((x) => x.m));
        $2("monthGraph").innerHTML = "<h3>" + list.reduce((a, x) => a + x.m, 0) + " m walked · " + list.reduce((a, x) => a + x.visits.length, 0) + ' visits</h3><div class="month">' + ["M", "T", "W", "T", "F", "S", "S"].map((x) => "<b>" + x + "</b>").join("") + list.map(({ key: key2, m: m2, visits }, i) => '<button style="' + (i ? "" : "grid-column:" + ((d.getDay() + 6) % 7 + 1)) + '" data-day="' + i + '">' + (i + 1) + "<small>" + visits.length + '×</small><progress value="' + (+m2 || 0) + '" max="' + max + '"></progress></button>').join("") + '</div><div id="dayVisits"></div>';
        $2("monthGraph").onclick = (e) => {
          const b = e.target.closest("[data-day]");
          if (b) {
            const x = list[b.dataset.day];
            $2("dayVisits").innerHTML = note(x.key + " · " + x.m + " m") + x.visits.map((v) => btn("go:" + v.place, name(at2(v.place)))).join("");
          }
        };
      }
      const monitorDays = () => user().activity?.days || {};
      $2("month12").onchange = show;
      show();
    };
  }

  // config/release.json
  var release_default = {
    version: 1,
    archive: "html",
    product: "SIET Campus Atlas",
    dashboard: "frontend/dashboard/index.html",
    campus: "explore-campus/layout.html",
    outdoor: "explore-campus/maps/outdoor/campus.json"
  };

  // frontend/components/profile.mjs
  function profileDesk(ctx) {
    const { api, $: $2, pages, actions, at: at2, btn, field, sel, check: check2, note, notice, download, open, settings, store, guest, save, key: key2, names, events, battery } = ctx;
    const { s, places, data } = api;
    const prefix = vaultPrefix(), root = key2.slice(prefix.length), prefs = api.settingsKey.slice(prefix.length);
    const profiles = () => JSON.parse(localStorage.getItem("atlas.people") || "{}");
    const switchTo = (id) => {
      localStorage.setItem("atlas.active", id);
      location.reload();
    };
    const guard = () => {
      if (guest() || api.state().active || ctx.sharing()) throw Error("Leave guest mode and end guidance and sharing first.");
    };
    function create(label, contents) {
      guard();
      if (!label.trim()) throw Error("Enter a name.");
      const all = profiles(), id = String(Date.now()), written = [];
      all[id] = label.slice(0, 80);
      try {
        for (const [suffix, body] of Object.entries(contents)) {
          const k = "atlas." + id + "." + suffix;
          localStorage.setItem(k, JSON.stringify(body));
          written.push(k);
        }
        localStorage.setItem("atlas.people", JSON.stringify(all));
      } catch (e) {
        written.forEach((k) => localStorage.removeItem(k));
        throw e;
      }
      switchTo(id);
    }
    pages.identity = (c) => {
      const all = profiles(), o = settings();
      c.innerHTML = note("Current profile · " + (all[localStorage.getItem("atlas.active")] || "Default")) + note("Profiles separate local lists on this browser. Anyone using the browser can switch profiles.") + btn("switchTo:default", "Default") + Object.entries(all).map(([id, label]) => btn("switchTo:" + id, label)).join("") + field("profile12", "New profile name") + btn("create12", "Create & switch") + "<h3>Transfer this profile</h3>" + note("Private JSON includes contact, parking pin, activity, schedule and saved plans. Keep it private. Import adds a separate profile. Temporary reference images and live GPS samples are excluded.") + btn("backup12", "Export this profile") + '<label>Import a trusted backup<input id="restore12" type="file" accept=".json"></label><h3>Dashboard shortcuts</h3>' + Object.entries(names).map(([k, l]) => check2("tile" + k, l[0], !o.tiles || o.tiles.includes(k))).join("") + btn("layout12", "Save shortcuts", "primary") + "<h3>All campus tools</h3>" + Object.entries(names).map(([k, l]) => btn(k, l[0])).join("");
      $2("restore12").onchange = async (e) => {
        try {
          const f = e.target.files[0];
          if (!f || f.size > 6e6) throw Error("Choose a profile under 6 MB.");
          const item = JSON.parse(await f.text(), (k, v) => {
            if (["__proto__", "prototype", "constructor"].includes(k) || typeof v === "number" && !isFinite(v)) throw Error("Invalid data");
            return v;
          });
          const x = item.profile, extra = x?.suite || {};
          const invalid = () => {
            throw Error("Unsupported or incomplete profile.");
          };
          if (!["SIET-profile", "SIET-12"].includes(item.type) || !x?.prefs || ![x.favs, x.history, x.board, x.schedule, x.receipts].every(Array.isArray)) invalid();
          if ([...x.favs, ...x.history, ...x.schedule.map((a) => a.place), ...(extra.visits || []).map((a) => a.place)].some((id) => !at2(id))) invalid();
          if (x.contact && !/^\+?\d{3,15}$/.test(x.contact)) invalid();
          if (x.schedule.some((a) => !isFinite(+new Date(a.date)) || !/^\d\d:\d\d$/.test(a.time) || !Number.isInteger(a.day) || a.day < 0 || a.day > 6 || !["Class", "Exam", "Event"].includes(a.type))) invalid();
          for (const k of ["routes", "recent", "visits", "avoid", "tasks", "marks", "views", "searches", "tiles"]) if (extra[k] != null && !Array.isArray(extra[k])) invalid();
          for (const r of [...extra.routes || [], ...extra.recent || []]) if (!at2(r.a) || !at2(r.b) || !["walk", "car", "chair", "bike", "cycle"].includes(r.mode)) invalid();
          if (extra.views?.some((v) => ![v.eye, v.target].every((p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite)))) invalid();
          if (extra.avoid?.some((x2) => !Number.isInteger(x2.id) || x2.id < 0 || x2.id >= data.lines.reduce((n, p) => n + p.length - 1, 0))) invalid();
          if (x.pin && (!Array.isArray(x.pin.xy) || !x.pin.xy.every(Number.isFinite) || x.pin.xy.length !== 2)) invalid();
          if (x.activity && (!x.activity.days || !x.activity.visits || !x.activity.picks || !Array.isArray(x.activity.deviations))) invalid();
          if (x.folders?.some((f2) => !Array.isArray(f2.ids))) invalid();
          const values = { [root]: x, [prefs]: item.settings || {} };
          for (const [id, body] of Object.entries(item.plans || {})) {
            if (at2(id)?.kind !== "building" || !Array.isArray(body.nodes) || !Array.isArray(body.links)) invalid();
            values[root + ".floor." + id] = body;
            if (Array.isArray(item.versions?.[id])) values[root + ".floor." + id + ".versions"] = item.versions[id];
          }
          if (confirm("Open this backup as a new local profile?")) create("Imported " + (/* @__PURE__ */ new Date()).toLocaleString(), values);
        } catch (err) {
          notice(err.message);
        }
      };
    };
    actions.layout12 = () => {
      settings().tiles = Object.keys(names).filter((k) => $2("tile" + k).checked);
      save();
      open();
    };
    actions.create12 = () => create($2("profile12").value, {});
    actions.switchTo = (id) => {
      guard();
      if (id === "default" || Object.hasOwn(profiles(), id)) switchTo(id === "default" ? "" : id);
    };
    actions.backup12 = () => {
      guard();
      save();
      const plans = {}, versions = {};
      for (const p of places.filter((x) => x.kind === "building")) {
        const k = key2 + ".floor." + p.id;
        if (localStorage.getItem(k)) {
          plans[p.id] = JSON.parse(localStorage.getItem(k));
          versions[p.id] = JSON.parse(localStorage.getItem(k + ".versions") || "[]");
        }
      }
      download("SIET-profile.json", JSON.stringify({ type: "SIET-profile", version: release_default.version, profile: ctx.user(), settings: JSON.parse(localStorage.getItem(api.settingsKey) || "{}"), plans, versions }));
    };
    const diagnostic = () => ({ version: release_default.version, online: navigator.onLine, secure: isSecureContext, webGL: !!api.twin(), gpsAPI: !!navigator.geolocation, screenWake: !!navigator.wakeLock, storage: canStore(), places: places.length, photos: document.querySelectorAll("#preferences img").length || new Set(places.flatMap((p) => p.photos)).size, offline: s.offlineStatus || "Unknown", battery: battery() ? Math.round(100 * battery().level) + "%" : "Unavailable", errors: events });
    function canStore() {
      try {
        localStorage.setItem("atlas.check", "1");
        localStorage.removeItem("atlas.check");
        return true;
      } catch {
        return false;
      }
    }
    pages.device = (c) => {
      const o = settings();
      c.innerHTML = sel("vision", [["", "Default"], ["orange", "Blue and vermilion"], ["purple", "Purple and gold"]], o.vision || "", "Colour vision · 2D routes") + check2("thumb", "One-handed controls on phones", o.thumb) + check2("autoBattery", "Battery saver below 20% when supported", o.autoBattery) + btn("access12", "Apply", "primary") + '<h3>Diagnostics</h3><div class="card">' + Object.entries(diagnostic()).map(([k, v]) => note(k + " · " + (k === "errors" ? v.length : v))).join("") + "</div>" + btn("report12", "Export diagnostics") + note("No coordinates, contact or schedule in the report.");
    };
    actions.access12 = () => {
      Object.assign(settings(), { vision: $2("vision").value, thumb: $2("thumb").checked, autoBattery: $2("autoBattery").checked });
      store();
      notice("Saved");
    };
    actions.report12 = () => download("SIET-diagnostics.json", JSON.stringify(diagnostic(), null, 2));
  }

  // explore-campus/tools/suite.mjs
  function addSuite(ctx) {
    const { api, pages, actions, at: at2, btn, field, sel, picker, note, notice, download, open, close, apply, schematic, diagram, user, save, clean, links } = ctx;
    const { s, places, esc, name, state, map, monitor, data } = api;
    const $2 = (id) => document.getElementById(id);
    const check2 = (k, l, b) => '<label><input type="checkbox" id="' + k + '" ' + (b ? "checked" : "") + "> " + l + "</label>";
    const settings = () => {
      var _a;
      return (_a = user()).suite ?? (_a.suite = { autoBattery: true });
    };
    const target = () => s.dest?.id > 0 ? s.dest : at2(8);
    const geo = api.field, trail = geo.state.trail;
    const names = {
      explore: ["Explore in 3D", "3D ಅನ್ವೇಷಣೆ", "3D भ्रमण"],
      navigator: ["Navigation display", "ದಿಕ್ಕುಗಳು", "मार्गदर्शन"],
      compare: ["Compare routes", "ಮಾರ್ಗ ಹೋಲಿಕೆ", "मार्ग तुलना"],
      journeys: ["My routes", "ನನ್ನ ಮಾರ್ಗಗಳು", "मेरे मार्ग"],
      streets: ["Avoid roads", "ರಸ್ತೆ ತಪ್ಪಿಸಿ", "सड़क टालें"],
      notebook: ["Place notebook", "ಸ್ಥಳ ಟಿಪ್ಪಣಿಗಳು", "स्थान नोटबुक"],
      week: ["Weekly timetable", "ಅಧ್ಯಯನ ಯೋಜನೆ", "अध्ययन योजना"],
      calendar: ["My calendar", "ನನ್ನ ಕ್ಯಾಲೆಂಡರ್", "मेरा कैलेंडर"],
      focus: ["Study timer", "ಓದುವ ಸಮಯ", "अध्ययन घड़ी"],
      records: ["Attendance & tasks", "ಹಾಜರಾತಿ", "उपस्थिति और कार्य"],
      identity: ["Profiles & data", "ಪ್ರೊಫೈಲ್", "प्रोफ़ाइल और डेटा"],
      device: ["Device & access", "ಸಾಧನ", "डिवाइस और पहुँच"]
    };
    Object.assign(links, names);
    const tiles = () => Object.keys(names).filter((k) => !settings().tiles || settings().tiles.includes(k)).map((k) => btn(k, names[k][state().kn ? 1 : state().hi ? 2 : 0])).join("");
    const home = () => '<section class="newDesk"><div class="stack"><strong>My shortcuts</strong>' + btn("identity", "Customise") + '</div><div class="deskTiles">' + tiles() + "</div></section>";
    const baseClosed = [...data.closed];
    let battery, deadline, mini, animation, lastAlert = "";
    function update() {
      const opts = settings();
      s.v12 = opts;
      if (!opts.trail) trail.length = 0;
      document.body.dataset.vision = ["orange", "purple"].includes(opts.vision) ? opts.vision : "";
      document.body.classList.toggle("thumb", !!opts.thumb);
      s.eco = !!user().prefs.eco || !!(opts.autoBattery && battery && !battery.charging && battery.level < 0.2);
      document.body.classList.toggle("atlasRain", !!opts.rain && !s.reduced && !s.eco);
      const now = Date.now();
      const roads = (opts.avoid || []).filter((x) => !x.until || x.until > now);
      data.closed = [.../* @__PURE__ */ new Set([...baseClosed, ...roads.map((x) => x.id)])];
      clearTimeout(deadline);
      const expires = roads.filter((x) => x.until).sort((a, b) => a.until - b.until)[0]?.until;
      if (expires) deadline = setTimeout(() => {
        update();
        map.draw();
      }, Math.min(2147483647, expires - now + 50));
    }
    function store() {
      save();
      apply();
      update();
      map.draw();
    }
    navigator.getBattery?.().then((b) => {
      battery = b;
      for (const k of ["levelchange", "chargingchange"]) b.addEventListener(k, () => {
        update();
        map.draw();
      });
      update();
    }).catch(() => {
    });
    const events = [];
    function diagnostic(e) {
      events.unshift([(/* @__PURE__ */ new Date()).toISOString(), String(e?.name || "Error").slice(0, 60), Number(e?.lineno) || 0]);
      events.length = Math.min(events.length, 24);
    }
    addEventListener("error", (e) => diagnostic({ name: e.error?.name, lineno: e.lineno }));
    addEventListener("unhandledrejection", (e) => diagnostic(e.reason));
    const alert = document.createElement("aside-alert");
    alert.id = "tripAlert";
    alert.hidden = true;
    alert.setAttribute("role", "status");
    document.body.append(alert);
    function compass() {
      const origin = s.loc || s.path?.[0], end = s.path?.at(-1);
      if (!origin || !end) return "";
      const angle = Math.round((Math.atan2(end[0] - origin[0], origin[1] - end[1]) * 180 / Math.PI + 360) % 360);
      return "Destination " + ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(angle / 45) % 8] + " " + angle + "°";
    }
    function live() {
      const live2 = state(), o = settings(), g = geo.state;
      const warning = live2.active && !s.paused && live2.from === "gps" ? g.warning : "";
      const text = [warning, o.bearing && s.path ? compass() : "", o.bearing && s.loc ? g.motion : ""].filter(Boolean).join(" · ");
      alert.hidden = !text;
      if (alert.textContent !== text) alert.textContent = text;
      if (warning && warning !== lastAlert && s.buzz) navigator.vibrate?.([200, 90, 200]);
      lastAlert = warning;
      if (mini && !mini.closed) mini.document.body.innerText = [$2("turn").hidden ? "SIET" : $2("turn").textContent, $2("steps")?.querySelector("b")?.textContent, text].filter(Boolean).join("\n");
      if ($2("fieldState")) $2("fieldState").textContent = g.motion + " · " + trail.length + " samples · " + compass();
    }
    setInterval(() => {
      if (document.hidden) return;
      geo.predict(Date.now());
      live();
      if (!state().view3 && (s.v12?.predict && s.loc || s.v12?.arrows && s.path && !s.eco && !s.reduced)) map.draw();
    }, 350);
    pages.navigator = (c) => {
      const o = settings();
      c.innerHTML = '<div id="fieldState" class="card"></div>' + btn("fullNav", "Focus map") + btn("miniNav", "Floating directions") + btn("signals", "GPS & trips") + check2("bearing", "Destination compass and motion estimate", o.bearing) + check2("spin", "Rotate map with movement", o.spin) + check2("arrows", "Animated arrows and distance marks · 2D", o.arrows) + check2("predict", "Show brief position estimate · 2D", o.predict) + check2("trail", "Keep a GPS trail in memory", o.trail) + check2("heat", "Colour trail by accuracy", o.heat) + note("Blue ≤8 m · amber ≤25 m · pink above 25 m. Prediction lasts up to 8 seconds. Only actual fixes guide a trip. Motion and direction warnings are estimates.") + field("rate", "Speech speed · 0.5 to 2", o.rate ?? 1, "number") + field("volume", "Volume · 0 to 1", o.volume ?? 1, "number") + btn("navSave", "Apply", "primary") + btn("replay", "Replay trail") + btn("trailClear", "Erase trail") + '<div id="trailBox"></div>';
      for (const k of ["rate", "volume"]) $2(k).step = ".1";
      live();
    };
    actions.navSave = () => {
      const o = settings();
      for (const k of ["spin", "bearing", "arrows", "predict", "trail", "heat"]) o[k] = $2(k).checked;
      if (o.heat) o.trail = true;
      o.rate = Math.max(0.5, Math.min(2, +$2("rate").value));
      o.volume = Math.max(0, Math.min(1, +$2("volume").value));
      store();
      close();
      if (o.predict || o.arrows || o.trail) api.view(false);
    };
    actions.trailClear = () => {
      trail.length = 0;
      geo.reset();
      clearInterval(animation);
      open("navigator");
      map.draw();
    };
    actions.replay = () => {
      if (!trail.length) return notice("Enable trail recording and use GPS first.");
      $2("trailBox").innerHTML = diagram + '<input aria-label="Replay sample" type="range" min="0" value="0" id="sample"><output id="sampleAt"></output>';
      const copy = trail.slice(), r = $2("sample");
      r.max = copy.length - 1;
      const paint = () => {
        const i = +r.value;
        schematic($2("scheme"), i ? [copy.slice(0, i + 1).map((x) => x.p)] : [], copy[i].p);
        $2("sampleAt").textContent = new Date(copy[i].time).toLocaleTimeString() + " ±" + Math.ceil(copy[i].accuracy) + " m";
      };
      clearInterval(animation);
      paint();
      r.oninput = () => {
        clearInterval(animation);
        paint();
      };
      if (!s.reduced) animation = setInterval(() => {
        if (+r.value >= +r.max || !r.isConnected) return clearInterval(animation);
        r.value++;
        paint();
      }, 160);
      clean(() => clearInterval(animation));
      r.scrollIntoView({ block: "nearest" });
    };
    actions.fullNav = () => {
      close();
      document.body.classList.add("focusNav");
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {
      });
      if (!$2("navExit")) {
        const exit = document.createElement("button");
        exit.textContent = "Exit focus";
        exit.id = "navExit";
        document.body.append(exit);
        exit.onclick = () => {
          document.body.classList.remove("focusNav");
          exit.remove();
          if (document.fullscreenElement) document.exitFullscreen().catch(() => {
          });
          api.twin()?.resize();
          map.draw();
        };
      }
      api.twin()?.resize();
      map.draw();
    };
    actions.miniNav = async () => {
      if (!window.documentPictureInPicture) return notice("This browser does not support floating windows. Try Focus map.");
      mini = await window.documentPictureInPicture.requestWindow({ width: 340, height: 175 });
      mini.document.body.style.cssText = "background:#102d38;color:white;font:600 21px/1.55 system-ui;padding:12px";
      live();
      close();
    };
    pages.explore = (c) => {
      const o = settings();
      c.innerHTML = note("Use the movement pad or WASD. In Drone, Q and E adjust altitude. Tap a simulated walker to make them wave. A section cut shows the model shell only.") + '<div class="deskTiles">' + ["Walk", "Third person", "Bicycle", "Drone", "Bird’s eye", "Arrival"].map((l, i) => btn("lens:" + i, l)).join("") + "</div>" + picker("building12", s.dest?.kind === "building" ? s.dest.id : o.soloId || 8, "Building", places.filter((p) => p.kind === "building")) + check2("isolate", "Isolate building", o.isolate) + check2("cut", "Horizontal section", o.cut) + '<label>Section height · metres<input id="cutAt" type="range" min="1" max="17" value="' + (+o.cutAt || 7) + '"></label><label>Building opacity<input id="opacity" type="range" min="10" max="100" value="' + (+o.opacity || 100) + '"></label>' + check2("solar", "Real-time campus sun and sky", o.solar) + check2("rain", "Simulate rain", o.rain) + btn("visual12", "Apply scene", "primary") + btn("display", "3D controls") + "<h3>Camera</h3>" + field("camName", "Bookmark name") + btn("saveView", "Save view") + btn("shot", "Save high-resolution PNG") + (o.views || []).map((v, i) => '<div class="stack">' + btn("loadView:" + i, v.label) + btn("delView:" + i, "Remove") + "</div>").join("");
    };
    function need3D() {
      if (!api.twin()) throw Error("WebGL is unavailable. The 2D plan is still available.");
    }
    actions.lens = (id) => {
      need3D();
      const p = at2($2("building12").value);
      close();
      api.view(true);
      api.twin().lens(+id, p);
    };
    actions.visual12 = () => {
      need3D();
      const o = settings();
      for (const k of ["solar", "rain", "cut", "isolate"]) o[k] = $2(k).checked;
      o.soloId = +$2("building12").value;
      o.opacity = +$2("opacity").value;
      o.cutAt = +$2("cutAt").value;
      close();
      api.view(true);
      store();
      if (o.isolate || o.cut) map.fit(at2(o.soloId).pts);
    };
    actions.saveView = () => {
      var _a;
      need3D();
      const views = (_a = settings()).views ?? (_a.views = []);
      if (views.length >= 20) throw Error("Remove an old view first.");
      views.push({ label: $2("camName").value.trim() || "View " + (views.length + 1), ...api.twin().bookmark() });
      save();
      open("explore");
    };
    actions.loadView = (i) => {
      need3D();
      close();
      api.view(true);
      api.twin().recall(settings().views[i]);
    };
    actions.delView = (i) => {
      settings().views.splice(+i, 1);
      save();
      open("explore");
    };
    actions.shot = () => {
      need3D();
      close();
      if (!state().view3) api.view(true);
      api.twin().snapshot();
    };
    const network = edges(data.lines);
    pages.streets = (c) => {
      const o = settings(), blocked = (o.avoid || []).filter((x) => !x.until || x.until > Date.now());
      const label = (i) => {
        const [a, b] = network[i], mid = a.map((v, k) => (v + b[k]) / 2);
        const nearest = places.slice().sort((m2, n) => dist(center(m2), mid) - dist(center(n), mid))[0];
        return "#" + (i + 1) + " · " + name(nearest) + " · " + Math.round(dist(a, b)) + " m";
      };
      c.innerHTML = note("Personal detours affect new routes on this device. Choose a segment to highlight it.") + diagram + sel("segment", network.map((_, i) => [i, label(i)]).filter(([i]) => !baseClosed.includes(i)), 0) + sel("duration12", [[0, "Until removed"], [30, "30 minutes"], [120, "2 hours"], [1440, "One day"]], 0) + btn("block12", "Avoid segment", "primary") + blocked.map((x) => btn("allow12:" + x.id, label(x.id) + " · Reopen")).join("");
      const paint = () => schematic($2("scheme"), [network[+$2("segment").value]]);
      $2("segment").onchange = paint;
      paint();
      $2("scheme").onclick = (e) => {
        const r = e.target.getBoundingClientRect(), p = [(e.clientX - r.left) * 890 / r.width, (e.clientY - r.top) * 530 / r.height];
        let best = Infinity, selected;
        network.forEach(([[x, y], [a, b]], i) => {
          if (baseClosed.includes(i)) return;
          const dx = a - x, dy = b - y, t = Math.min(1, Math.max(0, ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy)));
          const d = Math.hypot(p[0] - x - t * dx, p[1] - y - t * dy);
          if (d < best) {
            best = d;
            selected = i;
          }
        });
        if (best < 35) {
          $2("segment").value = selected;
          paint();
        }
      };
    };
    const roadsChange = () => {
      if (state().active) throw Error("Stop guidance before changing roads.");
      store();
      api.refresh();
      open("streets");
    };
    actions.block12 = () => {
      if (state().active) throw Error("Stop guidance before changing roads.");
      const id = +$2("segment").value, mins = +$2("duration12").value;
      settings().avoid = [...(settings().avoid || []).filter((r) => r.id !== id), { id, until: mins ? Date.now() + mins * 6e4 : 0 }];
      roadsChange();
    };
    actions.allow12 = (id) => {
      if (state().active) throw Error("Stop guidance before changing roads.");
      settings().avoid = (settings().avoid || []).filter((x) => x.id != id);
      roadsChange();
    };
    const saved = () => {
      var _a;
      return (_a = settings()).routes ?? (_a.routes = []);
    };
    const history2 = () => {
      var _a;
      return (_a = settings()).recent ?? (_a.recent = []);
    };
    const summary = (r) => name(at2(r.a)) + " → " + name(at2(r.b)) + " · " + r.mode;
    const nowRoute = () => {
      const a = state().origin?.id, b = s.dest?.id;
      return at2(a) && at2(b) ? { a, b, mode: state().mode, index: state().index, time: Date.now() } : null;
    };
    function record() {
      var _a;
      if (s.dest?.id > 0) {
        const entries = (_a = settings()).visits ?? (_a.visits = []);
        entries.unshift({ place: s.dest.id, time: Date.now() });
        entries.length = Math.min(500, entries.length);
      }
      save();
    }
    function log() {
      const r = nowRoute();
      if (!r || !s.path) return;
      history2().unshift(r);
      history2().length = Math.min(120, history2().length);
      save();
    }
    pages.journeys = (c) => {
      const rows = (xs, k) => xs.map((r, i) => '<div class="card">' + btn("useRoute:" + k + i, summary(r)) + "<small>" + esc(new Date(r.time).toLocaleString()) + "</small>" + btn("forgetRoute:" + k + i, "Remove") + "</div>").join("") || note("No routes yet");
      const counts = /* @__PURE__ */ new Map();
      for (const r of history2()) {
        const k = summary(r), v = counts.get(k) || { count: 0, r };
        v.count++;
        counts.set(k, v);
      }
      c.innerHTML = note("Only named endpoints are saved. Start a manual route to add it to history. Routes are recalculated when opened.") + btn("bookmark12", "Bookmark current route") + btn("compare", "Compare routes") + "<h3>Frequent</h3>" + [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 4).map((x) => btn("useRoute:h" + history2().indexOf(x.r), summary(x.r) + " × " + x.count)).join("") + "<h3>Bookmarks</h3>" + rows(saved(), "s") + "<h3>Trip history</h3>" + btn("eraseHistory", "Clear trips") + rows(history2(), "h");
    };
    actions.eraseHistory = () => {
      settings().recent = [];
      save();
      open("journeys");
    };
    actions.bookmark12 = () => {
      const r = nowRoute();
      if (!r || !s.path) return notice("Select a named origin and destination first.");
      if (!saved().some((x) => summary(x) === summary(r) && x.index === r.index)) saved().unshift(r);
      save();
      open("journeys");
    };
    const collection = (k) => k[0] === "s" ? saved() : history2();
    actions.forgetRoute = (k) => {
      collection(k).splice(+k.slice(1), 1);
      save();
      open("journeys");
    };
    actions.useRoute = (k) => {
      const r = collection(k)[+k.slice(1)];
      close();
      api.manual(at2(r.a), at2(r.b), r.mode);
      api.pickPath(r.index);
    };
    let choices = [];
    pages.compare = (c) => {
      const o = settings();
      c.innerHTML = picker("from12", nowRoute()?.a ?? 32, "From") + picker("to12", target().id, "To") + sel("priority", [["metres", "Shortest"], ["minutes", "Fastest"], ["count", "Fewest turns"]], o.priority || "metres", "Sort available routes") + field("limit12", "Maximum walking metres · 0 for unlimited", o.limit || 0, "number") + field("mass12", "Body mass in kg · optional for energy estimate", "", "number") + note("Estimates across available routes. Difficulty uses turns and walking distance. Energy is a rough estimate of active travel. Wheelchair access is unverified.") + btn("rank12", "Compare", "primary") + btn("streets", "Avoid roads") + diagram + '<section id="ranked"></section>' + btn("pdf12", "Save route PDF") + btn("gpx12", "Save GPX");
      actions.rank12();
    };
    let currentChoice;
    actions.rank12 = () => {
      const a = at2($2("from12").value), b = at2($2("to12").value), mass = Math.max(0, Math.min(500, +$2("mass12").value));
      const priority = $2("priority").value, limit = Math.max(0, +$2("limit12").value);
      Object.assign(settings(), { priority, limit });
      save();
      choices = [];
      currentChoice = null;
      for (const mode of ["walk", "cycle", "bike", "car", "chair"]) {
        const r = journey(data, a, b, state().strict, mode);
        r.paths.forEach((path, index) => {
          const m2 = routeFactors(path, r.legs?.[index], mode, monitor.pace());
          if (m2.metres > 0 && (!limit || m2.walk <= limit)) choices.push({ ...m2, path, index, mode, a, b });
        });
      }
      choices.sort((a2, b2) => a2[priority] - b2[priority] || a2.metres - b2.metres);
      const min = (k) => Math.min(...choices.map((x) => x[k]));
      $2("ranked").innerHTML = choices.map((x, i) => '<div class="card"><strong>' + x.mode + (x.index ? " · Alt" : "") + (x.metres === min("metres") ? " · Shortest" : "") + (x.minutes === min("minutes") ? " · Fastest" : "") + "</strong><p>" + Math.round(x.metres) + " m · " + x.minutes.toFixed(1) + " min · " + Math.round(x.walk) + " m on foot · " + x.count + " turns · " + x.effort + (mass && x.mode !== "chair" ? " · ~" + Math.round(x.kcalKg * mass) + " kcal" : "") + "</p>" + btn("plot12:" + i, "Preview") + btn("take12:" + i, "Directions") + "</div>").join("") || note("No route within the walking limit. Try different endpoints or a higher limit.");
      if (choices.length) actions.plot12(0);
      else schematic($2("scheme"), []);
    };
    actions.plot12 = (i) => {
      currentChoice = choices[i];
      schematic($2("scheme"), [currentChoice.path]);
      $2("ranked").querySelectorAll(".card").forEach((el, n) => el.classList.toggle("picked", n == i));
    };
    actions.take12 = (i) => {
      const r = choices[i];
      close();
      api.manual(r.a, r.b, r.mode);
      api.pickPath(r.index);
    };
    actions.pdf12 = () => {
      if (currentChoice) {
        const r = currentChoice;
        diagramPDF($2("scheme"), name(r.a) + " → " + name(r.b), r.mode + " · " + Math.round(r.metres) + " m · " + Math.ceil(r.minutes) + " min · " + r.count + " turns", download);
      }
    };
    actions.gpx12 = () => {
      if (currentChoice) download("SIET-route.gpx", routeGPX(currentChoice.path), "application/gpx+xml");
    };
    const desk = { ...ctx, $: $2, settings, store, check: check2, diagnostic, events, baseClosed, battery: () => battery, names };
    lifeDesk(desk);
    profileDesk(desk);
    update();
    return { home, record, log, update, lookup: (q) => {
      if (!q.trim()) return [];
      return places.filter((p) => {
        const r = settings().notes?.[p.id];
        return r && [r.nick, r.tags].join(" ").toLowerCase().includes(q.trim().toLowerCase());
      });
    }, searched: (text) => {
      if (!text.trim()) return;
      settings().searches = [text.trim().slice(0, 100), ...(settings().searches || []).filter((x) => x !== text.trim())].slice(0, 30);
      save();
    }, clear: () => {
      trail.length = 0;
      geo.reset();
      mini?.close();
      update();
    } };
  }

  // explore-campus/tools/extras.mjs
  function extendTools(ctx) {
    const { api, pages, actions, at: at2, btn, field, sel, picker, list, note, notice, download, open, close, qr, shareText, apply, freshPoint, user, guest, save, clean } = ctx;
    const { s, places, esc, name, state, monitor } = api;
    const $2 = (id) => document.getElementById(id);
    const stats = () => {
      var _a;
      return (_a = user()).activity ?? (_a.activity = { days: {}, picks: {}, visits: {}, deviations: [] });
    };
    const prefs = () => user().prefs;
    const check2 = (id, label, val) => '<label><input type="checkbox" id="' + id + '" ' + (val ? "checked" : "") + "> " + label + "</label>";
    const enhance = (key2, fn) => {
      const previous = pages[key2];
      pages[key2] = (c) => {
        previous(c);
        fn(c);
      };
    };
    const modes = ["walk", "car", "bike", "cycle", "chair"];
    const origin = () => state().origin?.id > 0 ? state().origin.id : 32;
    const target = () => s.dest?.id > 0 ? s.dest.id : 8;
    const rank = (key2) => places.filter((p) => stats()[key2][p.id]).sort((a, b) => stats()[key2][b.id] - stats()[key2][a.id]);
    const walk = (a, b) => {
      const path = a && api.runTrip(a, b).paths[0];
      return path ? length(path) : Infinity;
    };
    pages.display = (c) => {
      c.innerHTML = note("Vehicles and walkers are simulations. Motion pauses with battery saver or reduced motion.") + btn("panorama", "Campus flyover", "primary") + btn("homeView", "End flyover") + check2("motion", "Water and foliage", s.motion) + check2("traffic", "Simulated traffic and pedestrians", s.traffic) + check2("noRoof", "Open roofs", s.noRoof) + check2("fade", "Transparent buildings on routes", s.fade) + btn("visual", "Apply in 3D") + btn("look", "Daylight");
    };
    actions.visual = () => {
      for (const k of ["motion", "traffic", "noRoof", "fade"]) prefs()[k] = $2(k).checked;
      save();
      apply();
      if ($2("view").hidden) return notice("3D requires WebGL");
      close();
      api.view(true);
    };
    actions.panorama = () => {
      if (!api.fly()) return notice("Enable WebGL and turn off reduced motion.");
      close();
    };
    actions.homeView = () => {
      api.map.home();
      close();
    };
    pages.pinMap = (c) => {
      c.innerHTML = note("Choose a spot within 20 m of a clear path. The pin snaps to the walking network.") + btn("putPin", "Pick on map", "primary");
    };
    actions.putPin = () => {
      close();
      api.pin();
    };
    pages.signals = (c) => {
      c.innerHTML = '<div class="card" id="signalReadout" role="status"></div>' + btn("gpsOn", "Enable GPS") + check2("stayAwake", "Keep screen awake during navigation", s.stayAwake) + check2("autoZoom", "Zoom near turns", s.autoZoom) + btn("navPrefs", "Save") + "<h3>Route deviations</h3>" + stats().deviations.filter((x) => at2(x.id)).map((x) => note(new Date(x.time).toLocaleString() + " · " + name(at2(x.id)) + " · " + x.gap + " m")).join("") + btn("clearLog", "Clear deviations");
      const refresh = () => {
        if (!$2("signalReadout")) return;
        const { watch, lastFix } = state(), age = Math.floor((Date.now() - lastFix) / 1e3);
        const reading = watch == null ? "GPS off" : !s.position ? "Waiting for GPS" : age > 25 ? "Stale" : s.accuracy <= 8 ? "Good" : s.accuracy <= 25 ? "Fair" : "Weak";
        $2("signalReadout").innerHTML = "<strong>" + reading + "</strong>" + (s.position ? " · ±" + Math.ceil(s.accuracy) + " m · " + Math.max(age, 0) + " s" : "") + note("Based on reported accuracy and age, not radio strength.") + note(monitor.awake ? "Screen lock active" : navigator.wakeLock ? "Screen lock available" : "Screen lock unavailable");
      };
      refresh();
      let timer = setInterval(refresh, 1e3);
      clean(() => clearInterval(timer));
    };
    actions.navPrefs = () => {
      for (const k of ["autoZoom", "stayAwake"]) prefs()[k] = $2(k).checked;
      save();
      apply();
      monitor.lock(state().active && !s.paused && state().from === "gps" && s.stayAwake);
      notice("Saved");
    };
    actions.clearLog = () => {
      stats().deviations = [];
      save();
      open("signals");
    };
    pages.insights = (c) => {
      const log = stats(), visited = rank("visits"), opened = rank("picks");
      c.innerHTML = '<div class="card"><b>' + visited.length + " / " + places.length + '</b> · Destinations reached<progress value="' + visited.length + '" max="' + places.length + '"></progress></div>' + note("Estimated walking speed") + note((monitor.pace() * 0.06).toFixed(1) + " km/h · " + (log.pace ? "Personal estimate" : "Default pace")) + "<h3>Walking by day</h3>" + note("Estimated from GPS during active walking trips only.") + (Object.entries(log.days).sort().reverse().map(([day, m2]) => note(day + " · " + m2 + " m")).join("") || note("No walks recorded")) + "<h3>Frequent arrivals</h3>" + list(visited, (p) => " × " + log.visits[p.id]) + "<h3>Most opened</h3>" + list(opened.slice(0, 5), (p) => " × " + log.picks[p.id]) + btn("clearActivity", "Reset activity");
    };
    actions.clearActivity = () => {
      if (confirm(api.t("Clear local activity and learned pace?"))) {
        delete user().activity;
        if (user().suite) user().suite.visits = [];
        api.field.state.trail.length = 0;
        save();
        open("insights");
      }
    };
    const folders = () => {
      var _a;
      return (_a = user()).folders ?? (_a.folders = []);
    };
    enhance("saved", (c) => {
      c.insertAdjacentHTML("beforeend", "<h3>Folders</h3>" + field("folderName", "New folder") + btn("makeFolder", "Create") + folders().map((folder, i) => "<details><summary>" + esc(folder.label) + " · " + folder.ids.length + "</summary>" + list(folder.ids.map(at2).filter(Boolean)) + picker("inFolder" + i, target(), "Place") + btn("folderAdd:" + i, "Add") + btn("folderDrop:" + i, "Remove") + btn("folderDelete:" + i, "Delete folder") + "</details>").join(""));
    });
    actions.makeFolder = () => {
      const label = $2("folderName").value.trim();
      if (!label || folders().some((f) => f.label === label)) throw Error("Enter a unique name");
      folders().push({ label, ids: [] });
      save();
      open("saved");
    };
    for (const act of ["folderAdd", "folderDrop", "folderDelete"]) actions[act] = (i) => {
      const f = folders()[i], id = +$2("inFolder" + i).value;
      if (act === "folderDelete") {
        if (!confirm(api.t("Delete folder?"))) return;
        folders().splice(i, 1);
      } else if (act === "folderDrop") f.ids = f.ids.filter((x) => x !== id);
      else if (!f.ids.includes(id)) {
        f.ids.push(id);
        if (!user().favs.includes(id)) user().favs.push(id);
      }
      save();
      open("saved");
    };
    pages.near = (c) => {
      c.innerHTML = sel("around", [["gps", "My GPS"], ...places.map((p) => [p.id, name(p)])], freshPoint() ? "gps" : target(), "Walking from") + '<div class="filterGrid">' + sel("walkingLimit", [[0, "Any time"], ...[2, 5, 10, 15].map((x) => [x, x + " min"])], 0, "Walking time") + sel("kindFilter", [["", "All places"], ...[...new Set(places.map((p) => p.kind))].map((x) => [x, x])], "", "Category") + "</div>" + sel("distanceType", [["walk", "Walking distance"], ["direct", "Straight-line distance"]], "walk") + check2("photoOnly", "With photos", false) + check2("favOnly", "Favourites only", false) + '<div id="nearList" aria-live="polite"></div>';
      let serial = 0;
      async function show() {
        const token = ++serial, from = $2("around").value === "gps" ? freshPoint() : at2($2("around").value);
        const dest = $2("nearList"), limit = +$2("walkingLimit").value;
        if (!from) {
          dest.innerHTML = note("Select a start or wait for GPS") + btn("gpsOn", "Enable GPS");
          return;
        }
        dest.textContent = "Calculating…";
        const found = [];
        const direct = $2("distanceType").value === "direct", kind = $2("kindFilter").value;
        const photos = $2("photoOnly").checked, saved = $2("favOnly").checked;
        $2("walkingLimit").disabled = direct;
        for (const p of places) {
          if (!dest.isConnected || token !== serial) return;
          if (p.id === from.id || kind && p.kind !== kind || photos && !p.photos.length || saved && !user().favs.includes(p.id)) continue;
          const m2 = direct ? dist(Array.isArray(from) ? from : ctx.point(from), ctx.point(p)) : walk(from, p), minutes = Math.ceil(m2 / monitor.pace());
          if (isFinite(m2) && (direct || !limit || minutes <= limit)) found.push({ p, m: m2, minutes });
          if (found.length % 3 === 0) await new Promise((r) => {
            setTimeout(r, 0);
          });
        }
        if (!dest.isConnected || token !== serial) return;
        dest.innerHTML = found.sort((a, b) => a.m - b.m).map(({ p, m: m2, minutes }) => btn("nearGo:" + p.id, name(p) + " · " + Math.round(m2) + " m" + (direct ? "" : " · " + minutes + " min"), "item")).join("") || note("No results");
      }
      c.onchange = show;
      show();
    };
    actions.nearGo = (id) => {
      const a = $2("around").value;
      close();
      if (a === "gps") {
        api.liveRoute(at2(id), "walk");
      } else api.manual(at2(a), at2(id));
    };
    enhance("ask", (c) => {
      const suggestions = [.../* @__PURE__ */ new Set([...user().schedule.map((x) => at2(x.place)), ...user().favs.map(at2), ...rank("visits"), ...rank("picks")])].filter(Boolean).slice(0, 5);
      c.insertAdjacentHTML("beforeend", note("Try “from Engineering to Hospital”") + (suggestions.length ? "<h3>Suggested for you</h3>" + list(suggestions) : ""));
    });
    function routeHash(hash) {
      const q = new URLSearchParams(hash);
      if (!q.has("route")) return false;
      const [a, b, mode] = q.get("route").split(",");
      if (!at2(b) || a !== "gps" && !at2(a) || !modes.includes(mode)) return false;
      close();
      if (a === "gps") {
        api.liveRoute(at2(b), mode);
      } else api.manual(at2(a), at2(b), mode);
      return true;
    }
    const webURL = () => ["https:", "http:"].includes(location.protocol) || !api.pack ? location.origin + location.pathname : "https://gnanun.github.io/siet-campus-atlas/";
    pages.shareRoute = (c) => {
      c.innerHTML = sel("sendA", [["gps", "Recipient GPS"], ...places.map((p) => [p.id, name(p)])], state().from === "gps" ? "gps" : origin(), "From") + picker("sendB", target(), "To") + sel("sendMode", modes.map((m2) => [m2, m2 === "chair" ? "Wheelchair · unverified" : m2]), state().mode, "Travel mode") + '<div class="pair"><canvas id="qr" aria-label="Route QR"></canvas><div><a id="routeLink"></a><br>' + btn("passRoute", "Share") + btn("saveRouteQR", "Save QR") + "</div></div>" + note("The route link never includes your GPS coordinates.");
      function show() {
        const href = webURL() + "#route=" + [$2("sendA").value, $2("sendB").value, $2("sendMode").value].join(",");
        $2("routeLink").href = href;
        $2("routeLink").textContent = href;
        qr(href);
      }
      c.onchange = show;
      show();
    };
    actions.passRoute = () => shareText($2("routeLink").href);
    actions.saveRouteQR = () => {
      const a = document.createElement("a");
      a.download = "SIET-route.png";
      a.href = $2("qr").toDataURL();
      a.click();
    };
    enhance("student", (c) => {
      c.insertAdjacentHTML("beforeend", "<h3>Departure reminders</h3>" + note("Reminders appear while the page is open. Walking times use the selected origin.") + picker("leaveFrom", prefs().leaveFrom || origin(), "Walking from") + field("buffer", "Extra minutes", prefs().buffer ?? 5, "number") + check2("remind", "Remind me when to leave", prefs().remind) + btn("reminders", "Save reminders") + "<h3>Calendar</h3>" + btn("ics", "Export calendar") + '<label>Import calendar<input type="file" id="calendarFile" accept=".ics,text/calendar"></label>' + note("Match the venue to a campus name. Supports single and weekly events."));
      $2("calendarFile").onchange = async (e) => {
        try {
          const f = e.target.files[0];
          if (!f) return;
          if (f.size > 1e6) throw Error("File too large");
          const { events, skipped } = readCalendar(await f.text(), places);
          if (!c.isConnected) return;
          const count = user().schedule.length;
          for (const x of events) if (!user().schedule.some((y) => x.title === y.title && x.place === y.place && x.date === y.date)) user().schedule.push(x);
          save();
          open("student");
          notice("Imported " + (user().schedule.length - count) + " · Skipped " + skipped);
        } catch (err) {
          notice(err.message);
        }
      };
    });
    actions.ics = () => download("SIET.ics", calendarText(user().schedule, at2), "text/calendar");
    actions.reminders = () => {
      Object.assign(prefs(), { remind: $2("remind").checked, buffer: Math.min(120, Math.max(0, +$2("buffer").value)), leaveFrom: +$2("leaveFrom").value });
      save();
      notice("Saved");
      remind();
    };
    const notified = /* @__PURE__ */ new Set();
    function remind() {
      if (!prefs().remind || document.hidden) return;
      const now = Date.now();
      for (const x of user().schedule) {
        const d = +nextEntry(x), id = d + "-" + x.place;
        if (!at2(x.place) || d <= now || d - now > 3 * 36e5 || notified.has(id)) continue;
        const distance = walk(at2(prefs().leaveFrom), at2(x.place));
        if (!isFinite(distance) || now < d - (Math.ceil(distance / monitor.pace()) + prefs().buffer) * 6e4) continue;
        notified.add(id);
        const bar = $2("depart");
        bar.hidden = false;
        bar.querySelector("button").textContent = "Time to leave · " + x.title + " → " + name(at2(x.place));
        bar.querySelector("button").onclick = () => {
          bar.hidden = true;
          close();
          api.manual(at2(prefs().leaveFrom), at2(x.place));
        };
        bar.lastElementChild.onclick = () => bar.hidden = true;
        return;
      }
    }
    setInterval(remind, 3e4);
    setTimeout(remind, 1200);
    pages.backup = (c) => {
      c.innerHTML = note(s.offlineStatus || "Use the HTTPS website to enable offline access.") + btn("install", "Install app") + btn("update", "Check for updates") + "<h3>Preferences</h3>" + note("Includes language, map, display and navigation preferences. Excludes GPS, reports, contacts and schedules.") + btn("exportPrefs", "Back up settings") + '<label>Restore settings<input type="file" id="restorePrefs" accept=".json"></label>';
      $2("restorePrefs").onchange = async (e) => {
        try {
          const f = e.target.files[0];
          if (!f || f.size > 2e4 || guest()) throw Error("Use your profile and a settings backup.");
          const obj = JSON.parse(await f.text());
          if (obj.format !== "SIET-settings-1" || !obj.display || !obj.prefs) throw Error("Invalid backup");
          const clean2 = (o, keys) => Object.fromEntries(keys.filter((k) => typeof o[k] === "boolean").map((k) => [k, o[k]]));
          const p = clean2(obj.prefs, ["buzz", "smooth", "eco", "autoZoom", "landmarks", "motion", "noRoof", "fade", "traffic", "stayAwake"]);
          for (const [k, v] of Object.entries({ theme: ["light", "dark"], palette: ["classic", "forest", "coast", "sand"], sky: ["day", "night", "sunrise", "sunset", "auto"] })) if (v.includes(obj.prefs[k])) p[k] = obj.prefs[k];
          const d = clean2(obj.display, ["kn", "hi", "heading", "voice", "large", "contrast", "reduced"]);
          d.hidden = Array.isArray(obj.display.hidden) ? obj.display.hidden.filter((k) => typeof k === "string") : [];
          if (!confirm(api.t("Restore preferences and reload?"))) return;
          localStorage.setItem(api.settingsKey, JSON.stringify(d));
          Object.assign(prefs(), p);
          save();
          location.reload();
        } catch (err) {
          notice(err.message);
        }
      };
    };
    actions.install = async () => notice(await s.install?.() || "Use your browser menu to install or add to Home Screen.");
    actions.update = async () => {
      if (s.checkUpdate) await s.checkUpdate();
      notice(s.offlineStatus || "Open the HTTPS site");
    };
    actions.exportPrefs = () => {
      const { leaveFrom, buffer, remind: remind2, ...settings } = prefs();
      download("SIET-settings.json", JSON.stringify({ format: "SIET-settings-1", prefs: settings, display: JSON.parse(localStorage.getItem(api.settingsKey) || "{}") }));
    };
    return { stats, routeHash };
  }

  // explore-campus/maps/indoor/plan.mjs
  var kinds = ["Door", "Room", "Corridor", "Entrance", "Stairs", "Lift"];
  function check(p) {
    if (!p || !Array.isArray(p.nodes) || !Array.isArray(p.links) || p.nodes.length > 500 || p.links.length > 2e3 || p.nodes.some((n) => !n || !kinds.includes(n.kind) || typeof n.label !== "string" || !n.label.trim() || n.label.length > 80 || !Number.isInteger(n.floor) || n.floor < -5 || n.floor > 60 || ![n.x, n.y].every((v) => Number.isFinite(v) && v >= 0 && v <= 1))) throw Error("Invalid plan");
    if (p.furniture17 && (!Array.isArray(p.furniture17) || p.furniture17.length > 500 || p.furniture17.some((n) => !n || !Number.isInteger(n.floor) || !["Bed", "Table", "Chair", "Desk", "Shelf"].includes(n.kind) || ![n.x, n.y].every((v) => Number.isFinite(v) && v >= 0 && v <= 1)))) throw Error("Invalid furniture");
    if (p.walls && (!Array.isArray(p.walls) || p.walls.length > 2e3 || p.walls.some((w) => ![w.a, w.b].every((pt2) => pt2 && Number.isFinite(pt2.x) && Number.isFinite(pt2.y))))) throw Error("Invalid walls");
    if (p.guides && (typeof p.guides !== "object" || Object.values(p.guides).some((g) => !g || !Object.values(g).every(Number.isFinite)))) throw Error("Invalid calibration");
    if (p.zones && (!Array.isArray(p.zones) || p.zones.some((z) => !Array.isArray(z.pts) || z.pts.length < 3 || z.pts.some((p2) => ![p2.x, p2.y].every(Number.isFinite))))) throw Error("Invalid polygon");
    if (p.annotations && !Array.isArray(p.annotations)) throw Error("Invalid annotations");
    for (let edge of p.links) {
      if (!Array.isArray(edge) || edge.length !== 2 || edge.some((i) => !Number.isInteger(i) || !p.nodes[i]) || edge[0] === edge[1]) throw Error("Invalid connection");
      let [a, b] = edge.map((i) => p.nodes[i]);
      if (a.floor !== b.floor && (a.kind !== b.kind || !["Stairs", "Lift"].includes(a.kind))) throw Error("Connect levels using paired stairs or paired lifts.");
    }
    return p;
  }

  // explore-campus/maps/indoor/studio.mjs
  function floorExtensions(u) {
    const { $: $2, floor, building, buildings, plan, end, esc, options, notice, download, save, store, guest, qr, openLevel, restore, tools, trace } = u;
    const n = plan.nodes[end], here = plan.nodes.map((p, i) => [i, p]).filter(([, p]) => p.floor === floor);
    const val = (id, limit, min = 0) => Math.min(limit, Math.max(min, Number($2(id).value) || 0));
    const meta = plan.guides?.[floor] || {};
    const input = (id, label, value, type = "number") => "<label>" + label + '<input type="' + type + '" step="any" id="' + id + '" maxlength="100" value="' + esc(value ?? "") + '"></label>';
    const button = (id, text) => '<button id="' + id + '">' + text + "</button>";
    const versions = () => {
      try {
        return guest ? [] : JSON.parse(localStorage.getItem(store() + ".versions") || "[]");
      } catch {
        return [];
      }
    };
    const buildingList = buildings.map((b) => {
      try {
        const p = b === building ? plan : !guest && JSON.parse(localStorage.getItem(u.key + ".floor." + b.id));
        return p?.nodes?.length ? '<button data-block12="' + b.id + '">' + esc(b.name) + " · " + p.nodes.length + "</button>" : "";
      } catch {
        return "";
      }
    }).join("");
    const box = document.createElement("details");
    box.id = "studio12";
    box.open = tools.show;
    box.ontoggle = () => {
      if (box.isConnected) tools.show = box.open;
    };
    box.innerHTML = "<summary>Floor workspace</summary><h3>Saved buildings</h3>" + buildingList + "<h3>Level " + floor + " directory</h3>" + here.map(([i, p]) => '<button data-room12="' + i + '">' + esc(p.label + " · " + (p.category || p.kind)) + "</button>").join("") + '<div class="card" id="roomInfo"></div><h3>Drawing</h3>' + button("wall12", "Draw wall") + button("wallClear", "Remove last wall") + button("door12", "Place door") + '<label><input type="checkbox" id="snap12" ' + (tools.snap ? "checked" : "") + '> Snap corridors to axes or existing lines</label><p>Tap two endpoints per wall. Doors mark openings. Only explicit corridor links are used for routing. Inspect them for wall crossings.</p><h3>Image and scale</h3><div class="filterGrid">' + input("bgX", "Horizontal offset", meta.x || 0) + input("bgY", "Vertical offset", meta.y || 0) + input("bgSize", "Zoom %", meta.scale || 100) + input("bgAngle", "Rotation °", meta.rotation || 0) + input("metres12", "Width of full grid in m", meta.width || 0) + input("height12", "Height to next level in m", meta.height || 0) + "</div>" + button("guide12", "Set alignment and calibration") + "<h3>Plans</h3>" + button("walk12", "Walk traced route") + button("floorPdf", "Level PDF") + '<div id="hall"></div>' + (!guest ? button("version12", "Save snapshot") + '<select aria-label="Plan snapshot" id="snapshots">' + options(versions().map((x, i) => [i, new Date(x.at).toLocaleString()]), 0) + "</select>" + button("diff12", "Compare") + button("restorePlan", "Restore snapshot") + '<p id="delta12"></p>' : "");
    $2("walkthrough").after(box);
    const edit = $2("roomInfo");
    if (n) {
      edit.innerHTML = "<b>" + esc(n.label) + " · L" + n.floor + "</b><p>" + esc(n.description || n.kind) + "</p>" + input("category12", "Category", n.category || n.kind, "text") + input("info12", "Room details", n.description, "text") + '<div class="filterGrid">' + input("rw", "Width", n.w || 24) + input("rh", "Depth", n.h || 24) + input("ra", "Angle °", n.rot || 0) + input("colour12", "Colour", n.tint || "#f7ca72", "color") + "</div>" + (n.kind === "Stairs" ? '<label>Direction<select id="stairDir">' + options(["Both", "Up", "Down"].map((k) => [k, k]), n.dir || "Both") + "</select></label>" : "") + (n.kind === "Lift" ? "<p>Align the linked lift shaft to this point.</p>" + button("shaft", "Align lifts") : "") + button("edit12", "Update selected point") + button("anchor12", "Room QR") + '<div id="indoorQR"></div>';
      $2("edit12").onclick = () => {
        Object.assign(n, { category: $2("category12").value.trim(), description: $2("info12").value.trim(), w: val("rw", 300, 8), h: val("rh", 260, 8), rot: val("ra", 360, -360), tint: $2("colour12").value });
        if (n.kind === "Stairs") n.dir = $2("stairDir").value;
        save();
      };
      if ($2("shaft")) $2("shaft").onclick = () => {
        const group = /* @__PURE__ */ new Set([end]);
        for (const i of group) for (const link of plan.links) if (link.includes(i)) {
          for (const j of link) if (plan.nodes[j].kind === "Lift") group.add(j);
        }
        if (group.size === 1) return notice("Connect lifts on different levels first.");
        for (const j of group) Object.assign(plan.nodes[j], { x: n.x, y: n.y });
        save();
      };
      $2("anchor12").onclick = () => {
        const code = "SIETROOM:" + building.id + ":" + end + ":" + encodeURIComponent(n.label);
        $2("indoorQR").innerHTML = '<canvas id="qr"></canvas>' + button("getAnchor", "Download QR") + "<p>Scan in Atlas with the same saved plan. Verify the room before starting.</p>";
        qr(code);
        $2("getAnchor").onclick = () => {
          let a = document.createElement("a");
          a.href = $2("qr").toDataURL();
          a.download = "SIET-room.png";
          a.click();
        };
      };
    } else edit.textContent = "Choose a To point to edit or create a QR anchor.";
    box.onclick = (e) => {
      const { room12, block12 } = e.target.dataset;
      if (room12 != null) openLevel(+room12);
      if (block12) {
        $2("block").value = block12;
        $2("block").dispatchEvent(new Event("change"));
      }
    };
    $2("guide12").onclick = () => {
      plan.guides ?? (plan.guides = {});
      plan.guides[floor] = { x: val("bgX", 800, -800), y: val("bgY", 460, -460), scale: val("bgSize", 600, 5), rotation: val("bgAngle", 360, -360), width: val("metres12", 5e3), height: val("height12", 100) };
      save();
    };
    function arm(k) {
      tools.mode = k;
      tools.first = null;
      $2("draft").open = true;
      notice(k === "wall" ? "Tap two wall endpoints" : "Tap a doorway");
    }
    $2("wall12").onclick = () => arm("wall");
    $2("door12").onclick = () => arm("door");
    $2("wallClear").onclick = () => {
      const i = plan.walls?.findLastIndex((x) => x.floor === floor);
      if (i >= 0) {
        plan.walls.splice(i, 1);
        save();
      }
    };
    $2("snap12").onchange = (e) => tools.snap = e.target.checked;
    $2("floorPdf").onclick = () => diagramPDF($2("floorMap"), building.name + " · Level " + floor, here.length + " points · " + (meta.width ? "Grid width " + meta.width + " m" : "Uncalibrated"), download);
    if (!guest) {
      $2("version12").onclick = () => {
        try {
          localStorage.setItem(store() + ".versions", JSON.stringify([{ at: Date.now(), plan }, ...versions()].slice(0, 8)));
          u.rerender();
          notice("Saved on device");
        } catch {
          notice("Storage full. Export JSON instead.");
        }
      };
      const old = () => versions()[+$2("snapshots").value]?.plan;
      $2("restorePlan").onclick = () => {
        if (old() && confirm("Replace the current diagram?")) restore(old());
      };
      $2("diff12").onclick = () => {
        const prior = old();
        if (!prior) return notice("Save a snapshot first.");
        const labels = (p) => new Map(p.nodes.map((x) => [x.floor + " " + x.label, JSON.stringify(x)]));
        const a = labels(prior), b = labels(plan), diff = [];
        for (const [k, v] of b) if (a.get(k) !== v) diff.push((a.has(k) ? "Edited " : "Added ") + k);
        for (const k of a.keys()) if (!b.has(k)) diff.push("Removed " + k);
        for (const k of ["walls", "links", "guides"]) if (JSON.stringify(plan[k]) !== JSON.stringify(prior[k])) diff.push("Changed " + k);
        $2("delta12").textContent = diff.join(" · ") || "No differences";
      };
    }
    $2("walk12").onclick = () => {
      trace();
      const path = u.path().map((i) => plan.nodes[i]);
      if (path.length < 2) return;
      const hall = $2("hall");
      hall.innerHTML = '<canvas width="800" height="430" id="inside12"></canvas><input id="walkStep" type="range" min="0" max="' + (path.length - 1) + '" step=".01" value="0" aria-label="Walk route"><p>Illustrative corridor · drag to move</p>';
      const pen = $2("inside12").getContext("2d");
      function draw() {
        const value = +$2("walkStep").value, i = Math.min(path.length - 2, Math.floor(value)), t = value - i, a = path[i], b = path[i + 1];
        pen.fillStyle = "#132831";
        pen.fillRect(0, 0, 800, 430);
        const vertical = a.floor !== b.floor, shift = vertical ? 0 : Math.sin(t * Math.PI) * 36;
        pen.fillStyle = "#466070";
        pen.beginPath();
        pen.moveTo(0, 430);
        pen.lineTo(400 + shift, 190);
        pen.lineTo(800, 430);
        pen.fill();
        for (let j = 10; j >= 0; j--) {
          const z = 1 / Math.max(0.2, 1 + j - t), x = 400 + shift;
          pen.strokeStyle = "#94d2ce";
          pen.lineWidth = 2;
          pen.strokeRect(x - 390 * z, 190 - 180 * z, 780 * z, 400 * z);
          if (vertical && a.kind === "Stairs") {
            pen.fillStyle = "#89cbb9";
            pen.fillRect(x - 300 * z, 190 + 190 * z, 600 * z, 10 * z);
          }
        }
        if (vertical && a.kind === "Lift") {
          const opening = Math.abs(2 * t - 1) * 225;
          pen.fillStyle = "#829cae";
          pen.fillRect(100, 40, 300 - opening, 360);
          pen.fillRect(400 + opening, 40, 300 - opening, 360);
        }
        pen.fillStyle = "#102539";
        pen.fillRect(70, 18, 660, 60);
        pen.fillStyle = "white";
        pen.font = "bold 25px sans-serif";
        pen.textAlign = "center";
        pen.fillText("L" + a.floor + " " + a.label + " → L" + b.floor + " " + b.label, 400, 57, 610);
      }
      $2("walkStep").oninput = draw;
      draw();
      hall.scrollIntoView({ block: "nearest" });
    };
  }
  function indoorMeasure(plan, path) {
    let m2 = 0;
    for (let i = 1; i < path.length; i++) {
      const a = plan.nodes[path[i - 1]], b = plan.nodes[path[i]], g = plan.guides?.[a.floor];
      if (a.floor === b.floor) {
        if (!g?.width) return null;
        m2 += Math.hypot(a.x - b.x, (a.y - b.y) * 460 / 800) * g.width;
      } else for (let k = Math.min(a.floor, b.floor); k < Math.max(a.floor, b.floor); k++) {
        if (!plan.guides?.[k]?.height) return null;
        m2 += plan.guides[k].height;
      }
    }
    return m2;
  }

  // explore-campus/maps/indoor/levels.mjs
  function components(plan) {
    const adj = plan.nodes.map(() => []);
    for (const [a, b] of plan.links) {
      adj[a].push(b);
      adj[b].push(a);
    }
    const groups = [], seen = /* @__PURE__ */ new Set();
    adj.forEach((_, i) => {
      if (seen.has(i)) return;
      const q = [i];
      seen.add(i);
      for (const k of q) for (const j of adj[k]) if (!seen.has(j)) {
        q.push(j);
        seen.add(j);
      }
      groups.push(q);
    });
    return groups;
  }
  function levelView(canvas, plan, current, path, reduced, t) {
    const levels = [...new Set(plan.nodes.map((n) => n.floor))].sort((a, b) => a - b);
    let yaw = -0.42, pitch = 0.64, spread = 1, anchor;
    const ctx = canvas.getContext("2d");
    function paint() {
      const c = Math.cos(yaw), s = Math.sin(yaw), count = levels.length;
      const scale = Math.min(0.79, 390 / (Math.sin(pitch) * 790 + (count - 1) * 140 * spread));
      const project2 = (x, y, f) => {
        const z = (levels.indexOf(f) - (count - 1) / 2) * 140 * spread;
        return [400 + scale * (x * c - y * s), 230 + scale * ((x * s + y * c) * Math.sin(pitch) - z * Math.cos(pitch))];
      };
      const xy2 = (n) => project2((n.x - 0.5) * 800, (n.y - 0.5) * 460, n.floor);
      const line = (a, b, color, w) => {
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.lineTo(...b);
        ctx.strokeStyle = color;
        ctx.lineWidth = w;
        ctx.stroke();
      };
      ctx.clearRect(0, 0, 800, 460);
      ctx.font = "600 16px system-ui";
      if (!count) {
        ctx.fillStyle = "white";
        ctx.fillText(t("Add points to view floors"), 245, 230);
        return;
      }
      for (const f of levels) {
        const corners = [[-400, -230], [400, -230], [400, 230], [-400, 230]].map((pt2) => project2(...pt2, f));
        ctx.beginPath();
        corners.forEach((p) => ctx.lineTo(...p));
        ctx.closePath();
        ctx.fillStyle = f === current ? "#237c868c" : "#234e7380";
        ctx.fill();
        ctx.strokeStyle = f === current ? "#65efcf" : "#719cbe";
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.fillText("L" + f, ...corners[3]);
        for (const [i, j] of plan.links) {
          const a = plan.nodes[i], b = plan.nodes[j];
          if (Math.max(a.floor, b.floor) !== f) continue;
          const route = path.includes(i) && path.includes(j) && Math.abs(path.indexOf(i) - path.indexOf(j)) === 1;
          line(xy2(a), xy2(b), route ? "#63ffbe" : a.floor === b.floor ? "#99b9e4" : "#fbd291", route ? 6 : 3);
        }
        plan.nodes.forEach((n, i) => {
          if (n.floor !== f) return;
          const [x, y] = xy2(n);
          ctx.fillStyle = path.includes(i) ? "#77ffd4" : n.kind === "Room" ? "#fac579" : "#93d2ff";
          ctx.fillRect(x - 5, y - 9, 10, 10);
          if (current === f || path.includes(i)) {
            ctx.fillStyle = "white";
            ctx.fillText(n.label, x + 7, y - 7, 106);
          }
        });
      }
    }
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      anchor = [e.clientX, e.clientY, yaw, pitch];
    };
    canvas.onpointermove = (e) => {
      if (anchor) {
        yaw = anchor[2] + (e.clientX - anchor[0]) * 0.01;
        pitch = Math.min(1.35, Math.max(0.16, anchor[3] + (e.clientY - anchor[1]) * 0.01));
        paint();
      }
    };
    canvas.onpointerup = canvas.onpointercancel = () => anchor = null;
    paint();
    return (value) => {
      spread = value;
      paint();
    };
  }

  // explore-campus/maps/indoor/design.mjs
  var xy13 = (n) => [n.x, n.y];
  function permittedLink(plan, a, b) {
    if (a.restricted || b.restricted) return false;
    if (plan.minWidth && [a, b].some((n) => ["Door", "Entrance"].includes(n.kind) && !(n.widthCm >= plan.minWidth))) return false;
    if (a.floor !== b.floor) return true;
    if (!plan.walls?.length && !plan.zones?.length) return true;
    const road = [xy13(a), xy13(b)];
    for (const w of plan.walls || []) {
      if (w.floor !== a.floor) continue;
      const point = intersection(road, [xy13(w.a), xy13(w.b)]);
      if (point && ![a, b].some((n) => ["Door", "Entrance"].includes(n.kind) && Math.hypot((n.x - point[0]) * 800, (n.y - point[1]) * 460) <= 14)) return false;
    }
    for (const z of plan.zones || []) if (z.floor === a.floor && z.restricted) {
      const poly = z.pts.map(xy13);
      if (road.some((pt2) => inside(pt2, poly)) || poly.some((p, i) => intersection(road, [p, poly[(i + 1) % poly.length]]))) return false;
    }
    return true;
  }
  function splitCrossings(plan, floor) {
    const nodes = plan.nodes, links = plan.links;
    const cuts = links.map(([a, b]) => [a, b]);
    const corridor = (pair) => pair.every((i) => nodes[i].floor === floor && nodes[i].kind === "Corridor");
    for (let i = 0; i < links.length; i++) if (corridor(links[i])) {
      for (let j = 0; j < i; j++) if (corridor(links[j])) {
        if (links[i].some((k2) => links[j].includes(k2))) continue;
        const points = (x2) => links[x2].map((k2) => xy13(nodes[k2]));
        const cross2 = intersection(points(i), points(j));
        if (!cross2) continue;
        const [x, y] = cross2;
        let k = nodes.findIndex((n) => n.floor === floor && n.kind === "Corridor" && Math.hypot(n.x - x, n.y - y) < 1e-5);
        if (k < 0) {
          if (nodes.length >= 500) throw Error("Too many intersections.");
          k = nodes.push({ kind: "Corridor", floor, x, y, label: "J" + nodes.length }) - 1;
        }
        cuts[i].push(k);
        cuts[j].push(k);
      }
    }
    plan.links = cuts.flatMap(([a, ...rest]) => {
      const d = (i) => Math.hypot(nodes[i].x - nodes[a].x, nodes[i].y - nodes[a].y);
      const ids = [.../* @__PURE__ */ new Set([a, ...rest])].sort((i, j) => d(i) - d(j));
      return ids.slice(1).map((v, i) => [ids[i], v]);
    });
    return plan;
  }
  function outlineArea(pts) {
    return Math.abs(pts.reduce((sum, p, i) => {
      const n = pts[(i + 1) % pts.length];
      return sum + p.x * n.y - p.y * n.x;
    }, 0)) * 0.5;
  }
  function candidates(pixels, w, h, threshold) {
    const seen = new Uint8Array(w * h), out = [];
    for (let i = 0; i < w * h; i++) {
      if (seen[i] || pixels[i * 4] < threshold) continue;
      seen[i] = 1;
      const stack = [i];
      let l = w, r = 0, t = h, b = 0, n = 0;
      while (stack.length) {
        const a = stack.pop(), x = a % w, y = Math.floor(a / w);
        n++;
        l = Math.min(l, x);
        t = Math.min(t, y);
        r = Math.max(r, x);
        b = Math.max(b, y);
        for (const next of [x ? a - 1 : -1, x < w - 1 ? a + 1 : -1, a - w, a + w]) if (next >= 0 && next < w * h && !seen[next] && pixels[4 * next] >= threshold) {
          seen[next] = 1;
          stack.push(next);
        }
      }
      if (l && t && r < w - 1 && b < h - 1 && r - l > 8 && b - t > 8 && n > 120 && n > (b - t) * (r - l) * 0.45) out.push([[l, t], [r, t], [r, b], [l, b]].map(([x, y]) => ({ x: x / w, y: y / h })));
    }
    return out.slice(0, 100);
  }
  function rectify(source, corners, contrast) {
    const [a, b, c, d] = corners, dx = a.x - b.x + c.x - d.x, dy = a.y - b.y + c.y - d.y;
    const det = (b.x - c.x) * (d.y - c.y) - (d.x - c.x) * (b.y - c.y);
    if (Math.abs(det) < 1e-3 || outlineArea(corners) < 0.01) throw Error("Mark four corners clockwise, starting at top left.");
    const g = (dx * (d.y - c.y) - dy * (d.x - c.x)) / det, h = (dy * (b.x - c.x) - dx * (b.y - c.y)) / det;
    const work = document.createElement("canvas");
    work.width = 800;
    work.height = 460;
    const pen = work.getContext("2d");
    pen.filter = "contrast(" + contrast + "%) grayscale(1)";
    pen.drawImage(source, 0, 0, 800, 460);
    const src = pen.getImageData(0, 0, 800, 460).data, dst = pen.createImageData(800, 460);
    for (let i = 0; i < 800 * 460; i++) {
      const x = i % 800 / 800, y = Math.floor(i / 800) / 460;
      const coord = (k) => (a[k] + ((1 + g) * b[k] - a[k]) * x + ((1 + h) * d[k] - a[k]) * y) / (1 + g * x + h * y);
      const j = 4 * (Math.floor(coord("x") * 800) + Math.floor(coord("y") * 460) * 800);
      for (let k = 0; k < 4; k++) dst.data[i * 4 + k] = src[j + k] || 0;
    }
    pen.putImageData(dst, 0, 0);
    return work;
  }
  function edit13(u) {
    const { $: $2, plan, floor, tools, building, esc, save, notice, download, backgrounds, bgKey, draw, autoLabel, replace, nodeIndex, indices, getPath } = u;
    const n = plan.nodes[nodeIndex], layers = tools.layers ?? (tools.layers = {}), zones = () => plan.zones ?? (plan.zones = []);
    const b = (key2, l) => '<button data-edit="' + key2 + '">' + l + "</button>";
    const box = document.createElement("details");
    box.open = !!tools.more;
    box.id = "advanced13";
    box.ontoggle = () => {
      if (box.isConnected) tools.more = box.open;
    };
    $2("studio12").after(box);
    const width = plan.guides?.[floor]?.width;
    box.innerHTML = "<summary>Plan editor</summary><p>Use a real plan. Shapes and detected outlines are local drafts. Select From and To before comparing routes.</p>" + b("review", "Validate plan") + b("compare", "Compare indoor routes") + b("sign", "Print sign") + '<div id="review13"></div><h3>Levels and layers</h3>' + ["image", "walls", "links", "symbols", "zones", "notes"].map((k) => '<label><input type="checkbox" data-layer="' + k + '" ' + (layers[k] === false ? "" : "checked") + "> " + k + "</label>").join("") + '<h3>Geometry</h3><input id="label13" maxlength="75" placeholder="Room or annotation">' + b("polygon", "Draw room") + b("restricted", "Restricted area") + b("finish", "Finish polygon") + b("curve", "Curve · 3 taps") + b("cross", "Connect corridor crossings") + b("note", "Place annotation") + b("cancel", "Cancel drawing") + "<div>" + zones().map((z, i) => z.floor === floor ? b("drop-" + i, esc(z.label) + " · " + (width ? (outlineArea(z.pts) * width ** 2 * 460 / 800).toFixed(2) + " m²" : "Set grid width") + " ×") : "").join("") + '</div><h3>Access rules</h3><label>Minimum clear door width in cm · 0 ignores widths<input id="minimum13" type="number" value="' + (+plan.minWidth || 0) + '"></label>' + (n ? "<label>Selected point · " + esc(n.label) + '<input type="checkbox" id="deny13" ' + (n.restricted ? "checked" : "") + '> Restricted</label><label>Door or entrance width in cm<input type="number" id="width13" value="' + (+n.widthCm || 0) + '"></label>' : "") + b("access", "Apply restrictions") + '<p>With a minimum width, unknown widths are excluded. Access remains unverified.</p><h3>Image preparation</h3><label>Contrast %<input type="range" min="60" max="260" value="150" id="contrast13"></label>' + b("warp", "Crop and straighten · 4 corners") + b("enhance", "Enhance image") + b("detect", "Detect rooms") + b("accept", "Keep proposals") + '<h3>Bulk editing</h3><label>Number of draft rooms<input type="number" id="count13" value="5"></label>' + b("bulk", "Create grid") + b("csv", "Export CSV") + '<label>Import Atlas CSV<input type="file" id="csv13" accept=".csv"></label>';
    box.onchange = (e) => {
      if (e.target.dataset.layer) {
        layers[e.target.dataset.layer] = e.target.checked;
        draw();
      }
    };
    const report = (t) => {
      $2("review13").textContent = t;
      notice(t);
    };
    const arm = (k) => {
      tools.mode = k;
      tools.pts = [];
      tools.label = $2("label13").value.trim() || "L" + floor + " " + k;
      $2("draft").open = true;
      notice(k === "warp" ? "Top left, top right, bottom right, bottom left" : k === "curve" ? "Tap start, control and end points" : "Tap on the plan. Finish polygons below.");
      $2("floorMap").scrollIntoView({ block: "center" });
    };
    function finish() {
      tools.mode = null;
      tools.pts = [];
      tools.proposed = [];
      save();
    }
    function compare() {
      const [a, b2] = indices();
      if (a === b2) throw Error("Choose two different points.");
      const choices = [getPath(plan, a, b2), getPath(plan, a, b2, true)];
      for (const [i, n2] of plan.nodes.entries()) if (n2.kind === "Stairs" && i !== a && i !== b2) choices.push(getPath({ ...plan, links: plan.links.filter((x) => !x.includes(i)) }, a, b2));
      const paths = [...new Map(choices.filter((x) => x.length).map((x) => [x.join(), x])).values()];
      $2("review13").innerHTML = paths.map((x) => {
        const d = indoorMeasure(plan, x);
        return "<p>" + esc(x.map((j) => plan.nodes[j].label).join(" → ")) + " · " + (d == null ? x.length + " points" : d.toFixed(1) + " m") + "</p>";
      }).join("") || "No permitted route";
    }
    function perform(k) {
      const bg = backgrounds.get(bgKey);
      if (["warp", "enhance", "detect"].includes(k) && !bg) throw Error("Import a floor image in Edit floor diagram first.");
      if (["polygon", "restricted", "note", "curve", "warp"].includes(k)) return arm(k);
      if (k === "cancel") {
        tools.mode = null;
        tools.pts = [];
        tools.proposed = [];
        draw();
      }
      if (k === "finish") {
        if (!["polygon", "restricted"].includes(tools.mode) || tools.pts.length < 3) throw Error("Draw at least three vertices.");
        zones().push({ floor, label: tools.label, pts: tools.pts, restricted: tools.mode === "restricted" });
        finish();
      }
      if (k.startsWith("drop-")) {
        zones().splice(+k.split("-")[1], 1);
        save();
      }
      if (k === "enhance") {
        backgrounds.set(bgKey, rectify(bg, [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }], +$2("contrast13").value));
        draw();
      }
      if (k === "detect") {
        const image = document.createElement("canvas");
        image.width = 800;
        image.height = 460;
        const pen = image.getContext("2d"), g = plan.guides?.[floor] || {}, z = (g.scale || 100) / 100;
        pen.translate(400 + (g.x || 0), 230 + (g.y || 0));
        pen.rotate((g.rotation || 0) * Math.PI / 180);
        pen.scale(z, z);
        pen.drawImage(bg, -400, -230, 800, 460);
        tools.proposed = candidates(pen.getImageData(0, 0, 800, 460).data, 800, 460, 155);
        notice(tools.proposed.length + " proposed outlines. Check before keeping.");
        draw();
      }
      if (k === "accept") {
        for (const pts of tools.proposed || []) zones().push({ floor, label: "Draft " + (zones().length + 1), pts });
        finish();
      }
      if (k === "cross") replace(splitCrossings(structuredClone(plan), floor));
      if (k === "compare") compare();
      if (k === "access") {
        plan.minWidth = Math.max(0, Math.min(1e3, +$2("minimum13").value));
        if (n) {
          n.widthCm = Math.max(0, Math.min(1e3, +$2("width13").value));
          n.restricted = $2("deny13").checked;
        }
        save();
      }
      if (k === "review") {
        const links = plan.links.filter(([a, b2]) => permittedLink(plan, plan.nodes[a], plan.nodes[b2]));
        const groups = components({ ...plan, links }), levels = new Set(plan.nodes.map((n2) => n2.floor));
        report("Mapped levels " + levels.size + " · " + Math.min(100, Math.round(levels.size * 100 / (building.floors || 4))) + "% of model levels · " + groups.length + " connected groups · " + (plan.links.length - links.length) + " blocked links · " + plan.nodes.filter((n2) => n2.kind === "Door" && !n2.widthCm).length + " missing door widths");
      }
      if (k === "bulk") {
        const count = Math.min(80, Math.max(1, Math.floor(+$2("count13").value)));
        if (plan.nodes.length + count > 500) throw Error("Plan limit reached.");
        for (let i = 0; i < count; i++) plan.nodes.push({ x: 0.08 + i % 10 * 0.09, y: 0.1 + Math.floor(i / 10) * 0.11, label: autoLabel(floor, "Room"), kind: "Room", floor });
        save();
      }
      if (k === "csv") {
        const rows = plan.nodes.map((p, i) => [i, p.floor, p.kind, encodeURIComponent(p.label), p.x, p.y, plan.links.filter((e) => e[0] === i).map((e) => e[1]).join("|")].join(","));
        download("Atlas-rooms.csv", "id,floor,kind,labelURI,x,y,to\n" + rows.join("\n"), "text/csv");
      }
      if (k === "sign") {
        const [a, b2] = indices(), path = getPath(plan, a, b2);
        if (path.length < 2) throw Error("Select connected endpoints.");
        const page = document.createElement("div");
        page.id = "sign13";
        for (const i of path) {
          const p = plan.nodes[i], j = path[path.indexOf(i) + 1], q = plan.nodes[j];
          const item = document.createElement("article");
          item.innerHTML = "<small>" + esc(building.name) + " · Level " + p.floor + " · Estimate</small><h1>" + esc(plan.nodes[b2].label) + "</h1><h2>" + esc(p.label) + (q ? " → " + esc(q.label) + " · L" + q.floor : " · Destination") + "</h2>";
          page.append(item);
        }
        document.body.append(page);
        window.print();
        page.remove();
      }
    }
    box.onclick = (e) => {
      const k = e.target.dataset.edit;
      if (k) try {
        perform(k);
      } catch (err) {
        notice(err.message);
      }
    };
    $2("csv13").onchange = async (e) => {
      try {
        const file = e.target.files[0];
        if (!file || file.size > 2e5) throw Error("Choose an Atlas CSV under 200 KB.");
        const rows = (await file.text()).trim().split(/\r?\n/);
        if (rows.shift() !== "id,floor,kind,labelURI,x,y,to") throw Error("Use the Atlas CSV format.");
        const links = [], nodes = rows.map((line, i) => {
          const [id, f, kind, label, x, y, to] = line.split(",");
          if (+id !== i) throw Error("Check row IDs.");
          if (to) for (const j of to.split("|")) links.push([i, +j]);
          return { kind, label: decodeURIComponent(label), x: +x, y: +y, floor: +f };
        });
        if (confirm("Replace this plan with CSV points and links? JSON preserves the complete diagram.")) replace({ nodes, links });
      } catch (err) {
        notice(err.message);
      }
    };
    function tap(pt2) {
      if (!["curve", "polygon", "restricted", "warp", "note"].includes(tools.mode)) return false;
      tools.pts.push(pt2);
      try {
        if (tools.mode === "note") {
          (plan.annotations ?? (plan.annotations = [])).push({ ...pt2, label: tools.label, floor });
          finish();
        } else if (tools.mode === "warp" && tools.pts.length === 4) {
          backgrounds.set(bgKey, rectify(backgrounds.get(bgKey), tools.pts, +$2("contrast13").value));
          if (plan.guides?.[floor]) Object.assign(plan.guides[floor], { x: 0, y: 0, scale: 100, rotation: 0 });
          finish();
        } else if (tools.mode === "curve" && tools.pts.length === 3) {
          const [a, b2, c] = tools.pts, trial = structuredClone(plan);
          for (let i = 0; i <= 12; i++) {
            const t = i / 12, value = (k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b2[k] + t * t * c[k], j = trial.nodes.length;
            trial.nodes.push({ x: value("x"), y: value("y"), floor, label: autoLabel(floor, "Corridor", trial.nodes), kind: "Corridor" });
            if (i) trial.links.push([j - 1, j]);
          }
          tools.mode = null;
          tools.pts = [];
          replace(splitCrossings(trial, floor));
        } else {
          draw();
          notice(tools.pts.length + " points selected");
        }
      } catch (e) {
        tools.mode = null;
        tools.pts = [];
        notice(e.message);
      }
      return true;
    }
    function paint(pen) {
      pen.save();
      const poly = (pts, color) => {
        pen.strokeStyle = color;
        pen.lineWidth = 4;
        pen.beginPath();
        for (const p of pts) pen.lineTo(p.x * 800, p.y * 460);
        pen.closePath();
        pen.stroke();
        pen.fillStyle = color + "35";
        pen.fill();
      };
      if (layers.zones !== false) {
        for (const z of plan.zones || []) if (z.floor === floor) poly(z.pts, z.restricted ? "#ff524d" : "#60deda");
      }
      for (const pts of tools.proposed || []) poly(pts, "#ffcf51");
      if (tools.mode && tools.pts?.length) {
        poly(tools.pts, "#ffcc22");
        for (const p of tools.pts) pen.fillRect(p.x * 800 - 6, p.y * 460 - 6, 12, 12);
      }
      pen.font = "bold 19px sans-serif";
      pen.fillStyle = "white";
      if (layers.notes !== false) {
        for (const p of plan.annotations || []) if (p.floor === floor) pen.fillText(p.label, p.x * 800, p.y * 460);
      }
      pen.restore();
    }
    return { tap, paint };
  }

  // explore-campus/maps/indoor/work17.mjs
  var xy = (n) => [n.x * 800, n.y * 460];
  var on = (p, l) => p.floor === l;
  var gap = (a, b) => Math.hypot((a.x - b.x) * 800, (a.y - b.y) * 460);
  var shapes = { rectangle: "M-50 -50H50V50H-50Z", L: "M-50 -50H0V0H50V50H-50Z", T: "M-50 -50H50V-10H15V50H-15V-10H-50Z", U: "M-50 -50H-20V12H20V-50H50V50H-50Z" };
  var furnishings = { Desk: "▰", Chair: "▣", Bed: "▤", Table: "◯", Shelf: "▥" };
  function transformLevel(plan, floor, op) {
    const pts = [];
    for (const a of [plan.nodes, plan.furniture17, plan.annotations]) for (const p of a || []) if (on(p, floor)) pts.push(p);
    for (const wall of plan.walls || []) if (on(wall, floor)) pts.push(wall.a, wall.b);
    for (const z of plan.zones || []) if (on(z, floor)) pts.push(...z.pts);
    const next = pts.map(({ x, y }) => op === "mirror" ? [1 - x, y] : op === "half" ? [1 - x, 1 - y] : [0.5 - (y - 0.5) * 460 / 800, 0.5 + (x - 0.5) * 800 / 460]);
    if (next.some((p) => p.some((v) => v < 0 || v > 1))) throw Error("Rotation would clip the plan. Use 180° or move points inward.");
    pts.forEach((p, i) => {
      ;
      [p.x, p.y] = next[i];
      if (p.kind) {
        p.rot = op === "mirror" ? -(+p.rot || 0) : (+p.rot || 0) + (op === "half" ? 180 : 90);
        if (op === "mirror") p.flipped17 = !p.flipped17;
      }
    });
    return plan;
  }
  function doorPoint(room, corridor) {
    const dx = (corridor.x - room.x) * 800, dy = (corridor.y - room.y) * 460;
    const a = (room.rot || 0) * Math.PI / 180, x = dx * Math.cos(a) + dy * Math.sin(a), y = dy * Math.cos(a) - dx * Math.sin(a);
    const t = Math.min(1, (room.w || 24) / 2 / Math.abs(x || 1e-6), (room.h || 24) / 2 / Math.abs(y || 1e-6));
    return { x: room.x + dx * t / 800, y: room.y + dy * t / 460 };
  }
  function roomShape17(ctx, n, w, h) {
    if (n.flipped17) ctx.scale(-1, 1);
    ctx.scale(w / 100, h / 100);
    ctx.fill(new Path2D(Object.hasOwn(shapes, n.shape17) ? shapes[n.shape17] : shapes.rectangle));
  }
  function floor17({ $: $2, floor, canvas, plan, esc, notice, store, guest, download, replace, route }) {
    const { nodes, links } = plan;
    const rooms = nodes.map((n, i) => [n, i]).filter(([n]) => on(n, floor) && n.kind === "Room");
    const levels = [...new Set(nodes.map((n) => n.floor))].filter((n) => n !== floor);
    const box = document.createElement("details");
    box.id = "work17";
    const opts = (a) => Object.keys(a).map((k) => "<option>" + k + "</option>").join("");
    const button = (id, t) => '<button type="button" data-floor17="' + id + '">' + t + "</button>";
    let snapshots = [];
    if (!guest) try {
      snapshots = JSON.parse(localStorage.getItem(store() + ".versions16")) || [];
    } catch {
    }
    box.innerHTML = "<summary>Floor design · level " + floor + '</summary><p>Draft geometry only. Review suggested connections against an actual floor plan. Transformations leave the reference photograph unchanged.</p><div class="row17">' + button("mirror", "Mirror") + button("rotate", "Rotate 90°") + button("half", "Rotate 180°") + button("svg", "Export SVG") + '</div><h4>Room selection</h4><div class="roomList17">' + rooms.map(([n, i]) => '<label><input type="checkbox" data-room17="' + i + '"> ' + esc(n.label) + " " + esc(n.group17 || "") + "</label>").join("") + "</div>" + button("all", "All rooms") + button("group", "Group selected") + button("ungroup", "Ungroup") + '<label>Wing<input id="wing17" maxlength="10" value="A"></label>' + button("number", "Renumber selection") + '<label>Room shape<select id="shape17">' + opts(shapes) + "</select></label>" + button("shape", "Apply shape") + '<div class="row17">' + ["←", "→", "↑", "↓"].map((n, i) => button("shift" + i, n)).join("") + "</div><h4>Furniture</h4>" + Object.entries(furnishings).map(([k, v]) => '<button draggable="true" data-piece17="' + k + '">' + v + " " + k + "</button>").join("") + button("remove", "Remove last piece") + "<p>Drag onto the floor drawing, or select a room and tap a piece.</p><h4>Draft suggestions</h4>" + button("doors", "Suggest doors") + button("middle", "Generate corridor centreline") + button("stairs", "Suggest stair alignment") + '<label>Overlay level<select id="overlay17"><option value="">None</option>' + levels.map((l) => "<option>" + l + "</option>").join("") + '</select></label><canvas id="revision17" width="800" height="460"></canvas><label>Compare snapshot<select id="revisionSelect17"><option value="">None</option>' + snapshots.map((x, i) => '<option value="' + i + '">' + esc(new Date(x.at).toLocaleString()) + "</option>").join("") + '</select></label><p id="diff17"></p>' + button("debug", "Trace selected route") + button("matrix", "Room connectivity") + '<div id="output17" class="scroll17"></div>';
    $2("work16").before(box);
    const selected = () => [...box.querySelectorAll("[data-room17]:checked")].map((e) => +e.dataset.room17);
    const update = (fn) => {
      try {
        const ids = selected(), copy = structuredClone(plan);
        fn(copy);
        replace(copy);
        $2("work17").open = true;
        for (const el of $2("work17").querySelectorAll("[data-room17]")) el.checked = ids.includes(+el.dataset.room17);
      } catch (e) {
        notice(e.message);
      }
    };
    const out = $2("output17"), pen = $2("revision17").getContext("2d");
    const draw = (trace = []) => {
      pen.fillStyle = "#102e44";
      pen.fillRect(0, 0, 800, 460);
      const line = (a, b, col, w = 5) => {
        pen.beginPath();
        pen.moveTo(...xy(a));
        pen.lineTo(...xy(b));
        pen.lineWidth = w;
        pen.strokeStyle = col;
        pen.stroke();
      };
      function layer(d, l, col) {
        for (const [i, j] of d.links) if (on(d.nodes[i], l) && on(d.nodes[j], l)) line(d.nodes[i], d.nodes[j], col);
        for (const w of d.walls || []) if (on(w, l)) line(w.a, w.b, col, 8);
        for (const n of d.nodes) if (on(n, l)) {
          pen.save();
          pen.translate(...xy(n));
          pen.rotate((+n.rot || 0) * Math.PI / 180);
          pen.fillStyle = col;
          roomShape17(pen, n, n.w || 16, n.h || 16);
          pen.restore();
        }
      }
      const old = snapshots[$2("revisionSelect17").value]?.plan;
      if ($2("overlay17").value !== "") layer(plan, +$2("overlay17").value, "#b9a5f2a6");
      if (old) layer(old, floor, "#ff7755");
      layer(plan, floor, "#5bbec7bb");
      const diff = $2("diff17");
      diff.textContent = "Current · teal / overlay · violet";
      if (old) {
        let changes = 0;
        for (const [i, n] of nodes.entries()) if (on(n, floor) && JSON.stringify(n) !== JSON.stringify(old.nodes[i])) {
          changes++;
          pen.strokeStyle = "#ffdf63";
          pen.lineWidth = 3;
          pen.beginPath();
          pen.arc(...xy(n), 18, 0, Math.PI * 2);
          pen.stroke();
        }
        diff.textContent += " / old · coral / changed or added points · " + changes + " in yellow / net links · " + (links.length - old.links.length);
      }
      trace.slice(1).forEach((j, i) => {
        if (on(nodes[j], floor) && on(nodes[trace[i]], floor)) line(nodes[trace[i]], nodes[j], "#ffee46", 7);
      });
    };
    $2("overlay17").onchange = $2("revisionSelect17").onchange = () => draw();
    box.ontoggle = () => {
      if (box.open) draw();
    };
    function furniture(kind, x, y) {
      if (!Object.hasOwn(furnishings, kind)) return;
      update((p) => {
        if ((p.furniture17 || []).length >= 500) throw Error("Furniture limit reached.");
        (p.furniture17 ?? (p.furniture17 = [])).push({ kind, x, y, floor });
      });
    }
    box.ondragstart = (e) => {
      if (e.target.dataset.piece17) e.dataTransfer.setData("application/x-furniture", e.target.dataset.piece17);
    };
    for (const el of [canvas, $2("revision17")]) {
      el.addEventListener("dragover", (e) => {
        if (e.dataTransfer.types.includes("application/x-furniture")) e.preventDefault();
      });
      el.addEventListener("drop", (e) => {
        const k = e.dataTransfer.getData("application/x-furniture");
        if (!k) return;
        e.preventDefault();
        const r = el.getBoundingClientRect();
        furniture(k, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      });
    }
    box.onchange = (e) => {
      const id = e.target.dataset.room17, g = nodes[id]?.group17;
      if (g) {
        for (const input of box.querySelectorAll("[data-room17]")) if (nodes[input.dataset.room17].group17 === g) input.checked = e.target.checked;
      }
    };
    box.onclick = (e) => {
      const k = e.target.dataset.floor17, ids = selected(), piece = e.target.dataset.piece17;
      if (piece) {
        const n = nodes[ids[0]];
        return furniture(piece, n?.x ?? 0.5, n?.y ?? 0.5);
      }
      if (!k) return;
      if (k === "svg") {
        const coords = (p) => xy(p).join(" ");
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 460"><rect width="800" height="460" fill="#edf6fa"/>' + (plan.walls || []).filter((w) => on(w, floor)).map((w) => '<path d="M' + coords(w.a) + " L" + coords(w.b) + '" stroke="#182f45" stroke-width="6"/>').join("") + links.filter(([i, j]) => on(nodes[i], floor) && on(nodes[j], floor)).map(([i, j]) => '<path d="M' + coords(nodes[i]) + " L" + coords(nodes[j]) + '" stroke="#54838e" stroke-width="4"/>').join("") + nodes.filter((n) => on(n, floor)).map((n) => '<g transform="translate(' + coords(n) + ')"><path fill="#76d3bc" d="' + (Object.hasOwn(shapes, n.shape17) ? shapes[n.shape17] : shapes.rectangle) + '" transform="rotate(' + (+n.rot || 0) + ") scale(" + (n.flipped17 ? -1 : 1) * (+n.w || 24) / 100 + " " + (+n.h || 24) / 100 + ')"/><text y="-10" text-anchor="middle" font-size="12">' + esc(n.label) + "</text></g>").join("") + (plan.furniture17 || []).filter((n) => on(n, floor)).map((n) => '<text transform="translate(' + coords(n) + ')">' + esc(furnishings[n.kind] || "") + "</text>").join("") + '<text x="12" y="448">Unverified draft · Level ' + floor + "</text></svg>";
        return download("floor-" + floor + ".svg", svg, "image/svg+xml");
      }
      if (["half", "mirror", "rotate"].includes(k)) return update((p) => transformLevel(p, floor, k));
      if (k === "all") {
        for (const input of box.querySelectorAll("[data-room17]")) input.checked = true;
        return;
      }
      if (k === "remove") return update((p) => {
        const i = p.furniture17?.findLastIndex((n) => on(n, floor));
        if (i >= 0) p.furniture17.splice(i, 1);
      });
      if (k === "matrix") {
        const adj = nodes.map(() => []);
        for (const [a, b] of links) for (const [i, j] of [[a, b], [b, a]]) {
          const u = nodes[i], v = nodes[j];
          if (permittedLink(plan, u, v) && !(u.kind === "Stairs" && (u.dir === "Up" && v.floor < u.floor || u.dir === "Down" && v.floor > u.floor))) adj[i].push(j);
        }
        const sample = ids.length ? rooms.filter(([, i]) => ids.includes(i)) : rooms;
        out.innerHTML = "<p>✓ reachable through permitted links. Select rooms to narrow the table.</p><table><tr><th>Room</th>" + sample.map(([n]) => "<th>" + esc(n.label) + "</th>").join("") + "</tr>" + sample.map(([n, i]) => {
          const visited = /* @__PURE__ */ new Set([i]);
          for (const j of visited) for (const next of adj[j]) visited.add(next);
          return "<tr><th>" + esc(n.label) + "</th>" + sample.map(([, j]) => "<td>" + (visited.has(j) ? "✓" : "—") + "</td>").join("") + "</tr>";
        }).join("") + "</table>";
        return;
      }
      if (k === "debug") {
        const ids2 = route();
        draw(ids2);
        out.textContent = (ids2.length ? ids2.map((i) => nodes[i].label).join(" → ") : "No connected route between selected points.") + " · Blocked links: " + (links.filter(([i, j]) => !permittedLink(plan, nodes[i], nodes[j])).map(([i, j]) => nodes[i].label + " → " + nodes[j].label).join(", ") || "none");
        return;
      }
      if (["doors", "stairs", "middle"].includes(k)) {
        const draft = structuredClone(plan), changes = [];
        const nearest = (n, items) => items.sort((a, b) => gap(n, a) - gap(n, b))[0];
        if (k === "stairs") for (const n of draft.nodes.filter((n2) => on(n2, floor) && n2.kind === "Stairs")) {
          const ref = nearest(n, nodes.filter((a) => a.kind === "Stairs" && Math.abs(a.floor - floor) === 1));
          if (ref) {
            changes.push(n.label + " ↔ " + ref.label);
            n.x = ref.x;
            n.y = ref.y;
          }
        }
        if (k === "doors") for (const [n, i] of rooms) {
          const hall = nearest(n, nodes.filter((a) => on(a, floor) && a.kind === "Corridor"));
          if (!hall || links.some((pair) => pair.includes(i) && pair.some((j2) => nodes[j2].kind === "Door"))) continue;
          const door = { ...doorPoint(n, hall), kind: "Door", floor, label: "Draft door " + (i + 1) };
          const j = draft.nodes.push(door) - 1;
          if (permittedLink(draft, door, n)) draft.links.push([i, j]);
          if (permittedLink(draft, door, hall)) draft.links.push([j, nodes.indexOf(hall)]);
          changes.push(n.label + " → " + hall.label);
        }
        if (k === "middle") {
          const walls = (plan.walls || []).filter((w) => on(w, floor));
          if (walls.length < 2) {
            out.textContent = "Draw two parallel corridor walls first.";
            return;
          }
          const [a, z] = walls.slice(-2), [u, v] = gap(a.a, z.a) < gap(a.a, z.b) ? [z.a, z.b] : [z.b, z.a];
          const vector = (a2, b) => [(b.x - a2.x) * 800, (b.y - a2.y) * 460];
          const [x, y] = vector(a.a, a.b), [dx, dy] = vector(u, v);
          if (x * dx + y * dy < 0.94 * gap(a.a, a.b) * gap(u, v) || Math.min(gap(a.a, a.b), gap(u, v)) < 4) {
            out.textContent = "Use parallel walls with overlapping lengths.";
            return;
          }
          const add = (p, q) => draft.nodes.push({ floor, kind: "Corridor", label: "Centre " + draft.nodes.length, x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }) - 1;
          const pair = [add(a.a, u), add(a.b, v)];
          if (!permittedLink(draft, ...pair.map((i) => draft.nodes[i]))) {
            out.textContent = "A wall blocks the proposed line.";
            return;
          }
          draft.links.push(pair);
          changes.push("Connect the midpoints between your last two wall edges.");
        }
        out.textContent = changes.join(" · ") || "No candidates on this level.";
        if (changes.length) {
          const apply = document.createElement("button");
          apply.textContent = "Apply to draft";
          apply.onclick = () => update((p) => Object.assign(p, draft));
          out.append(apply);
        }
        return;
      }
      if (!ids.length) {
        out.textContent = "Select rooms first.";
        return;
      }
      const group = "G" + Date.now().toString(36).slice(-5);
      update((p) => ids.sort((a, b) => nodes[a].y - nodes[b].y || nodes[a].x - nodes[b].x).forEach((i, j) => {
        const n = p.nodes[i];
        if (k === "shape") n.shape17 = $2("shape17").value;
        if (k === "number") n.label = ($2("wing17").value.trim() || "A") + "-" + floor + "-" + String(j + 1).padStart(2, "0");
        if (k === "group") n.group17 = group;
        if (k === "ungroup") delete n.group17;
        if (k.startsWith("shift")) {
          const [dx, dy] = [[-8, 0], [8, 0], [0, -8], [0, 8]][+k.at(-1)];
          n.x += dx / 800;
          n.y += dy / 460;
        }
      }));
    };
  }
  function drawFurniture17(ctx, plan, floor) {
    ctx.save();
    ctx.font = "26px system-ui";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffce79";
    for (const n of plan.furniture17 || []) if (n.floor === floor) ctx.fillText(furnishings[n.kind], ...xy(n));
    ctx.restore();
  }

  // explore-campus/maps/indoor/workshop.mjs
  function draftLevel(level, rows) {
    const nodes = [], links = [];
    function add(kind, x, y) {
      const i = nodes.length;
      nodes.push({ kind, x, y, floor: level, label: "Draft " + kind + " " + (i + 1), ...kind === "Room" ? { w: 102, h: 72 } : {} });
      return i;
    }
    let previous = add("Entrance", 0.08, 0.5);
    for (let x of [0.23, 0.49, 0.75]) {
      const hall = add("Corridor", x, 0.5);
      links.push([previous, hall]);
      previous = hall;
      for (let y of rows === 2 ? [0.21, 0.79] : [0.21]) {
        const door = add("Door", x, y < 0.5 ? 0.32 : 0.68);
        links.push([hall, door], [door, add("Room", x, y)]);
      }
    }
    links.push([previous, add("Stairs", 0.91, 0.5)]);
    return { nodes, links };
  }
  function auditDraft(plan) {
    const { nodes, links } = plan;
    let overlaps = 0;
    nodes.forEach((a, i) => {
      if (a.kind !== "Room") return;
      for (const b of nodes.slice(i + 1)) if (b.kind === "Room" && b.floor === a.floor && Math.abs(a.x - b.x) * 1600 < (+a.w || 24) + (+b.w || 24) && Math.abs(a.y - b.y) * 920 < (+a.h || 24) + (+b.h || 24)) overlaps++;
    });
    const open = links.filter(([a, b]) => permittedLink(plan, nodes[a], nodes[b]));
    const seen = new Set(nodes.flatMap((n, i) => n.kind === "Entrance" ? [i] : []));
    let count;
    do {
      count = seen.size;
      for (const [a, b] of open) if (seen.has(a) || seen.has(b)) {
        seen.add(a);
        seen.add(b);
      }
    } while (count !== seen.size);
    return { "Unreachable from entrances": nodes.length - seen.size, "Blocked links": links.length - open.length, "Room overlaps (bounding boxes)": overlaps, "Rooms without a linked door": nodes.filter((n, i) => n.kind === "Room" && !links.some((pair) => pair.includes(i) && pair.some((j) => nodes[j].kind === "Door"))).length };
  }
  function workshop({ c, $: $2, canvas, floor, plan, esc, store, guest, notice, t = (x) => x, replace }) {
    const { nodes, links } = plan;
    const levels = [...new Set(nodes.map((n) => n.floor))].sort((a2, b2) => a2 - b2);
    const key2 = store() + ".versions16";
    let versions = [];
    if (!guest) try {
      const a2 = JSON.parse(localStorage.getItem(key2));
      if (Array.isArray(a2)) versions = a2.slice(0, 8);
    } catch {
    }
    const list = nodes.map((n, i) => '<option value="' + i + '">L' + n.floor + " · " + esc(n.label) + "</option>").join("");
    const box = document.createElement("details");
    box.id = "work16";
    box.innerHTML = "<summary>Floor workshop · " + levels.length + " levels · " + nodes.length + " points · " + links.length + " links</summary><p>Local draft only. Templates are fictional and must be replaced with a surveyed plan before use.</p>" + levels.map((n) => '<button data-level16="' + n + '">L' + n + " · " + nodes.filter((p) => p.floor === n).length + " points</button>").join("") + '<h4>1 · Choose an empty level</h4><input type="number" min="-5" max="60" id="level16" value="' + floor + '"><h4>2 · Select a draft template</h4><select id="layout16"><option value="1">Single row · 3 rooms</option><option value="2">Double row · 6 rooms</option></select><button id="create16">3 · Add template</button><h4>Level ' + floor + ' · Layout in drawing pixels</h4><button draggable="true" id="stairs16">Drag stairs onto plan or tap to add</button><button id="align16">Align room rows</button><label>Corridor stroke <input type="range" min="2" max="32" id="width16" value="' + (+plan.corridorWidth || 8) + '"></label>' + (nodes.length ? '<h4>Graph & dimensions</h4><label>Point A<select id="pointA16">' + list + '</select></label><label>Width<input type="number" id="w16" min="4" max="300"></label><label>Height<input type="number" id="h16" min="4" max="300"></label><button id="dims16">Resize room</button><label>Point B<select id="pointB16">' + list + '</select></label><button id="edge16">Connect</button><button id="cut16">Disconnect</button>' : "") + "<h4>Validation · schematic checks</h4>" + Object.entries(auditDraft(plan)).map(([l, n]) => "<div>" + l + " · " + n + "</div>").join("") + "<h4>Version history</h4>" + (guest ? "Guest session · use Export to keep drafts." : '<button id="version16">Save snapshot</button>' + versions.map((v, i) => '<button data-version16="' + i + '">Restore ' + esc(new Date(v?.at).toLocaleString()) + "</button>").join(""));
    canvas.before(box);
    const update = (fn, l = floor) => {
      try {
        const p = structuredClone(plan);
        fn(p);
        replace(p, l);
        $2("work16").open = true;
      } catch (e) {
        notice(e.message);
      }
    };
    box.querySelectorAll("[data-level16]").forEach((btn) => btn.onclick = () => update(() => {
    }, +btn.dataset.level16));
    box.querySelectorAll("[data-version16]").forEach((btn) => btn.onclick = () => {
      if (confirm(t("Restore this snapshot over your current draft?"))) update((p) => {
        for (const k of Object.keys(p)) delete p[k];
        Object.assign(p, versions[+btn.dataset.version16].plan);
      });
    });
    if (!guest) $2("version16").onclick = () => {
      try {
        localStorage.setItem(key2, JSON.stringify([{ at: Date.now(), plan }, ...versions].slice(0, 8)));
        update(() => {
        });
      } catch {
        notice("Snapshot unavailable. Export your plan.");
      }
    };
    $2("create16").onclick = () => {
      const l = $2("level16").valueAsNumber;
      if (!Number.isInteger(l) || l < -5 || l > 60 || levels.includes(l) || ["walls", "zones", "annotations"].some((k) => plan[k]?.some((v) => v.floor === l))) return notice("Select an empty level from −5 to 60.");
      const d = draftLevel(l, +$2("layout16").value);
      update((p) => {
        p.nodes.push(...d.nodes);
        p.links.push(...d.links.map((pair) => pair.map((i) => i + nodes.length)));
      }, l);
    };
    $2("align16").onclick = () => update((p) => {
      const rows = [];
      for (const n of p.nodes.filter((n2) => n2.floor === floor && n2.kind === "Room").sort((a2, b2) => a2.y - b2.y)) {
        const row = rows.find((y) => Math.abs(y - n.y) < 0.09);
        if (row == null) rows.push(n.y);
        else n.y = row;
      }
    });
    $2("width16").onchange = (e) => update((p) => p.corridorWidth = +e.target.value);
    const stairs = (x, y) => update((p) => p.nodes.push({ kind: "Stairs", label: "Stairs " + (nodes.length + 1), floor, x, y }));
    $2("stairs16").onclick = () => stairs(0.5, 0.5);
    $2("stairs16").ondragstart = (e) => e.dataTransfer.setData("application/x-siet", "stairs");
    canvas.ondragover = (e) => {
      if (e.dataTransfer.types.includes("application/x-siet")) e.preventDefault();
    };
    canvas.ondrop = (e) => {
      if (e.dataTransfer.getData("application/x-siet") !== "stairs") return;
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      stairs((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    };
    if (!nodes.length) return;
    const a = $2("pointA16"), b = $2("pointB16");
    a.value = nodes.findIndex((n) => n.floor === floor && n.kind === "Room");
    if (a.selectedIndex < 0) a.selectedIndex = 0;
    a.onchange = () => {
      const n = nodes[a.value];
      $2("w16").value = +n.w || 24;
      $2("h16").value = +n.h || 24;
      $2("dims16").disabled = n.kind !== "Room";
    };
    a.onchange();
    $2("dims16").onclick = () => update((p) => {
      for (const k of ["w", "h"]) {
        const v = $2(k + "16").valueAsNumber;
        if (!Number.isFinite(v) || v < 4 || v > 300) throw Error("Use 4–300 pixels.");
        p.nodes[a.value][k] = v;
      }
    });
    const matches = (l) => l.includes(+a.value) && l.includes(+b.value);
    $2("edge16").onclick = () => update((p) => {
      if (a.value === b.value || links.some(matches) || !permittedLink(p, nodes[a.value], nodes[b.value])) throw Error("Choose two distinct, unconnected, accessible points.");
      p.links.push([+a.value, +b.value]);
    });
    $2("cut16").onclick = () => {
      if (a.value !== b.value) update((p) => p.links = p.links.filter((l) => !matches(l)));
    };
  }

  // explore-campus/maps/indoor/floors.mjs
  function floorPath(plan, a, b, liftOnly = false) {
    const queue = [[a]], seen = /* @__PURE__ */ new Set([a]);
    while (queue.length) {
      const path = queue.shift(), last = path.at(-1);
      if (last === b) return path;
      for (const pair of plan.links) if (pair.includes(last)) {
        const to = pair.find((x) => x !== last);
        const src = plan.nodes[last], dst = plan.nodes[to];
        if (dst && !permittedLink(plan, src, dst)) continue;
        if (dst && src.kind === "Stairs" && (src.dir === "Up" && dst.floor < src.floor || src.dir === "Down" && dst.floor > src.floor)) continue;
        if (to == null || seen.has(to) || liftOnly && plan.nodes[to].kind === "Stairs") continue;
        seen.add(to);
        queue.push([...path, to]);
      }
    }
    return [];
  }
  function floorEditor(c, { buildings, place, name, esc, options, notice, hosted, call, download, guest, key: key2, route, connection, reduced, t, qr }) {
    let building = buildings.find((p) => p.id === place) || buildings[0], floor = 0, plan, start2 = 0, end = 0, path = [], stamp = "", drag = -1, avoidStairs = false;
    const $2 = (id) => c.querySelector("#" + id), store = () => key2 + ".floor." + building.id;
    const tools = { show: false, snap: true };
    const past = [], future = [], backgrounds = /* @__PURE__ */ new Map();
    let repaint, checkpoint = "", drawing = false, sceneMode = false, spacing = 1.5, linkStart = null, playToken = 0;
    function load() {
      tools.pts = tools.proposed = [];
      tools.mode = tools.first = null;
      past.length = future.length = 0;
      linkStart = null;
      playToken++;
      plan = { nodes: [], links: [] };
      path = [];
      drawing = false;
      floor = start2 = end = 0;
      stamp = "";
      try {
        if (connection?.id === building.id && guest && connection.plan) plan = check(connection.plan);
        else if (!guest && localStorage.getItem(store())) plan = check(JSON.parse(localStorage.getItem(store())));
      } catch {
      }
      checkpoint = JSON.stringify(plan);
      if (connection?.anchor && connection.id === building.id) {
        const n = plan.nodes[connection.start];
        if (n && n.label === connection.anchor && confirm("Set the indoor start to " + n.label + " on level " + n.floor + "?")) {
          start2 = end = connection.start;
          floor = n.floor;
        } else notice("Check the room and saved plan.");
        connection = null;
      }
      if (connection?.id === building.id && plan.nodes[connection.start] && plan.nodes[connection.end]) {
        avoidStairs = !!connection.avoidStairs;
        start2 = connection.start;
        end = connection.end;
        floor = plan.nodes[start2].floor;
        path = floorPath(plan, start2, end);
      }
      render();
      if (path.length) $2("find").click();
    }
    function save(restore = false) {
      check(plan);
      path = [];
      playToken++;
      const value = JSON.stringify(plan);
      if (!restore && value !== checkpoint) {
        past.push(checkpoint);
        if (past.length > 40) past.shift();
        future.length = 0;
      }
      checkpoint = value;
      if (connection?.id === building.id) connection.plan = plan;
      if (!guest) try {
        localStorage.setItem(store(), JSON.stringify(plan));
      } catch {
        notice("Storage full. Export your draft.");
      }
      render();
    }
    function rewind(source, dest) {
      if (!source.length) return;
      dest.push(checkpoint);
      plan = JSON.parse(source.pop());
      start2 = 0;
      end = Math.max(0, plan.nodes.length - 1);
      floor = plan.nodes[end]?.floor || 0;
      linkStart = null;
      save(true);
      $2("draft").open = true;
    }
    const autoLabel = (level, kind, nodes = plan.nodes) => {
      let k = 1, label;
      do {
        label = (kind === "Room" ? "R" : kind + " ") + level + "-" + String(k++).padStart(2, "0");
      } while (nodes.some((n) => n.label === label));
      return label;
    };
    function render() {
      playToken++;
      const items = plan.nodes.map((n, i) => [i, "L" + n.floor + " · " + n.label + " · " + n.kind]);
      c.innerHTML = '<select id="block" aria-label="Building">' + options(buildings.map((p) => [p.id, name(p)]), building.id) + "</select><p>Unverified schematic · " + plan.nodes.length + ' points. No indoor GPS. Check corridors before use.</p><div class="stack"><button id="outdoor">Outdoor directions</button><button id="lower">−</button><b>Level ' + floor + '</b><button id="higher">+</button></div><canvas id="floorMap" width="800" height="460" aria-label="Indoor draft"></canvas><div id="walkthrough"></div><label>Search rooms and levels<input type="search" id="roomQuery" placeholder="Find a room in this diagram"></label><div id="roomResults"></div><label>From<select id="nodeA">' + options(items, start2) + '</select></label><label>To<select id="nodeB">' + options(items, end) + '</select></label><label><input type="checkbox" id="liftOnly"> Exclude stair nodes</label><button id="find" class="primary">Trace indoor route</button><details ' + (plan.nodes.length ? "" : "open") + ' id="draft"><summary>Edit floor diagram</summary><p>Name a point, choose its type and tap the grid to place it. Drag to adjust. Connect points only along real corridors. Level 0 is ground.</p><input placeholder="Room or landmark" maxlength="80" id="room"><select id="nodeType">' + options(kinds.map((k) => [k, k]), "Room") + '</select><button id="join">Link From and To</button><button id="unlink">Unlink</button><button id="removeNode">Delete To</button></details><button id="exportPlan">Export JSON</button><label>Import JSON<input id="importPlan" type="file" accept=".json"></label>' + (hosted ? '<button id="loadPlan">Load campus plan</button><button id="publishPlan">Publish as admin</button>' : "");
      $2("floorMap").insertAdjacentHTML("beforebegin", '<div class="stack"><button id="toggle3">' + (sceneMode ? "2D" : "3D") + '</button><button id="connectivity">Check connections</button><button id="animatePath">Play route</button></div><section id="modelPanel" hidden><canvas width="800" height="460" id="level3d"></canvas><label>Floor spacing<input type="range" min="0" max="4" step=".1" id="spacing" value="' + spacing + '"></label><small>Drag to rotate · schematic only</small></section>');
      $2("draft").insertAdjacentHTML("afterbegin", '<div class="stack"><button id="undo" ' + (past.length ? "" : "disabled") + '>Undo</button><button id="redo" ' + (future.length ? "" : "disabled") + '>Redo</button><button id="copyFloor">Copy to next level</button><button id="drawCorridor" aria-pressed="' + drawing + '">Draw corridor</button><button id="dragRoom" draggable="true">Drag a room</button></div><small>Leave names blank for automatic numbering. Draw corridors by tapping successive points.</small><label>Floor image · local reference<input type="file" accept="image/png,image/jpeg,image/webp" id="floorImage"></label><button id="eraseImage">Remove image</button>');
      $2("find").insertAdjacentHTML("afterend", '<details><summary>Connect outdoor and indoor routes</summary><label>Outdoor door<select id="door">' + options((building.gates || []).map((g, i) => [i, g.label]), 0) + '</select></label><label>Matching indoor entrance<select id="entry">' + options(items.filter(([i]) => plan.nodes[i].kind === "Entrance"), start2) + '</select></label><button id="linkDoor">Navigate to door, then room</button></details>');
      let canvas = $2("floorMap"), ctx = canvas.getContext("2d"), nodes = plan.nodes;
      floorExtensions({
        c,
        $: $2,
        floor,
        building,
        buildings,
        plan,
        end,
        esc,
        options,
        notice,
        download,
        save,
        store,
        guest,
        qr,
        tools,
        trace,
        key: key2,
        path: () => path,
        rerender: render,
        openLevel: (i) => {
          end = i;
          floor = nodes[i].floor;
          path = [];
          render();
        },
        restore: (p) => {
          try {
            plan = check(p);
            start2 = end = 0;
            floor = plan.nodes[0]?.floor || 0;
            save();
          } catch (e) {
            notice(e.message);
          }
        }
      });
      const bgKey = store() + "." + floor;
      const design = edit13({
        $: $2,
        plan,
        floor,
        tools,
        building,
        esc,
        save,
        notice,
        download,
        backgrounds,
        bgKey,
        render,
        draw,
        autoLabel,
        nodeIndex: end,
        indices: () => [start2, end],
        getPath: floorPath,
        replace: (p) => {
          plan = check(p);
          start2 = end = 0;
          tools.pts = [];
          tools.proposed = [];
          tools.mode = tools.first = null;
          save();
        }
      });
      workshop({ c, $: $2, canvas, floor, plan, esc, store, guest, notice: (msg) => notice(t(msg)), t, replace: (p, l) => {
        plan = check(p);
        start2 = end = 0;
        floor = l;
        tools.pts = [];
        tools.proposed = [];
        tools.mode = tools.first = null;
        save();
      } });
      floor17({ $: $2, floor, canvas, plan, esc, notice, store, guest, download, replace: (p) => {
        plan = check(p);
        tools.first = tools.mode = null;
        save();
      }, route: () => floorPath(plan, start2, end, avoidStairs) });
      canvas.hidden = !!sceneMode;
      canvas.style.display = sceneMode ? "none" : "block";
      $2("modelPanel").hidden = !sceneMode;
      $2("toggle3").onclick = () => {
        sceneMode = !sceneMode;
        render();
      };
      $2("undo").onclick = () => rewind(past, future);
      $2("redo").onclick = () => rewind(future, past);
      $2("copyFloor").onclick = () => {
        if (floor >= 60 || nodes.some((n) => n.floor === floor + 1) || !nodes.some((n) => n.floor === floor)) return notice("Choose a populated floor with an empty level above.");
        const clone = structuredClone(plan), map = /* @__PURE__ */ new Map();
        nodes.forEach((n, i) => {
          if (n.floor === floor) {
            map.set(i, clone.nodes.length);
            clone.nodes.push({ ...n, label: autoLabel(floor + 1, n.kind, clone.nodes), floor: floor + 1 });
          }
        });
        for (const [a, b] of plan.links) if (map.has(a) && map.has(b)) clone.links.push([map.get(a), map.get(b)]);
        try {
          plan = check(clone);
          floor++;
          linkStart = null;
          save();
        } catch (e) {
          notice(e.message);
        }
      };
      $2("connectivity").onclick = () => {
        const groups = components(plan);
        notice(!nodes.length ? "No points yet" : groups.length === 1 ? "All points connected" : "Disconnected groups · " + groups.map((g) => nodes[g[0]].label + " (" + g.length + ")").join(" / "));
      };
      $2("linkDoor").onclick = () => {
        const input = $2("entry").value;
        if (!input || !nodes[end] || +input === end) return notice("Select an indoor entrance and a different destination.");
        const entry = +input, gate = +$2("door").value;
        if (!floorPath(plan, entry, end, avoidStairs).length || building.gates[gate]?.closed) return notice("No connection recorded.");
        if (confirm(t("Confirm the matching door. Indoor tracking is manual."))) route(building, { id: building.id, start: entry, end, gate, avoidStairs, plan });
      };
      $2("drawCorridor").onclick = () => {
        drawing = !drawing;
        $2("draft").open = true;
        linkStart = null;
        $2("drawCorridor").setAttribute("aria-pressed", drawing);
      };
      $2("dragRoom").ondragstart = (e) => e.dataTransfer.setData("text/plain", "SIET-room");
      canvas.ondragover = (e) => e.preventDefault();
      canvas.ondrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.getData("text/plain") === "SIET-room" && nodes.length < 500) {
          nodes.push({ ...mouse(e), floor, kind: "Room", label: $2("room").value.trim() || autoLabel(floor, "Room") });
          end = nodes.length - 1;
          save();
          $2("draft").open = true;
        }
      };
      $2("floorImage").onchange = async (e) => {
        try {
          const f = e.target.files[0];
          if (!f) return;
          if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 8e6) throw Error("Use PNG, JPEG or WebP under 8 MB.");
          const bitmap = await createImageBitmap(f, { resizeWidth: 1200 });
          if (!canvas.isConnected) {
            bitmap.close();
            return;
          }
          backgrounds.get(bgKey)?.close?.();
          backgrounds.set(bgKey, bitmap);
          draw();
        } catch (e2) {
          notice(e2.message);
        }
      };
      $2("eraseImage").onclick = () => {
        backgrounds.get(bgKey)?.close?.();
        backgrounds.delete(bgKey);
        draw();
      };
      repaint = draw;
      const xy2 = (n) => [n.x * 800, n.y * 460];
      function draw() {
        if (sceneMode) {
          const spread = levelView($2("level3d"), plan, floor, path, reduced, t);
          spread(spacing);
          $2("spacing").oninput = (e) => {
            spacing = +e.target.value;
            spread(spacing);
          };
        }
        ctx.clearRect(0, 0, 800, 460);
        const bg = backgrounds.get(bgKey);
        if (bg && tools.layers.image !== false) {
          const g = plan.guides?.[floor] || {}, scale = (g.scale || 100) / 100;
          ctx.save();
          ctx.globalAlpha = 0.67;
          ctx.translate(400 + (g.x || 0), 230 + (g.y || 0));
          ctx.rotate((g.rotation || 0) * Math.PI / 180);
          ctx.scale(scale, scale);
          ctx.drawImage(bg, -400, -230, 800, 460);
          ctx.restore();
        }
        for (const wall of plan.walls || []) if (wall.floor === floor && tools.layers.walls !== false) {
          ctx.strokeStyle = "#e1e6ff";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(...xy2(wall.a));
          ctx.lineTo(...xy2(wall.b));
          ctx.stroke();
        }
        ctx.fillStyle = "#6f9eab";
        for (let x = 20; x < 800; x += 40) for (let y = 20; y < 460; y += 40) ctx.fillRect(x, y, 2, 2);
        design.paint(ctx);
        for (let [a, b] of plan.links) if (tools.layers.links !== false && nodes[a].floor === floor && nodes[b].floor === floor) {
          ctx.beginPath();
          ctx.moveTo(...xy2(nodes[a]));
          ctx.lineTo(...xy2(nodes[b]));
          ctx.strokeStyle = !permittedLink(plan, nodes[a], nodes[b]) ? "#ff4343" : path.includes(a) && path.includes(b) && Math.abs(path.indexOf(a) - path.indexOf(b)) === 1 ? "#49ffbb" : "#808da8";
          ctx.lineWidth = Math.max(2, Math.min(32, +plan.corridorWidth || 8));
          ctx.stroke();
        }
        ctx.font = "bold 22px system-ui";
        ctx.textAlign = "center";
        nodes.forEach((n, i) => {
          if (n.floor !== floor || tools.layers.symbols === false) return;
          let [x, y] = xy2(n);
          ctx.fillStyle = path.includes(i) ? "#6affca" : n.kind === "Room" ? "#f7ca72" : "#97cfff";
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((+n.rot || 0) * Math.PI / 180);
          if (!path.includes(i)) {
            if (n.kind === "Door") ctx.fillStyle = "#ff8457";
            if (/^#[a-f0-9]{6}$/i.test(n.tint)) ctx.fillStyle = n.tint;
          }
          const w = +n.w || 24, h = +n.h || 24;
          roomShape17(ctx, n, w, h);
          ctx.restore();
          ctx.fillStyle = "white";
          ctx.fillText(n.label, Math.min(720, Math.max(80, x)), y > 50 ? y - 18 : y + 36, 155);
        });
        drawFurniture17(ctx, plan, floor);
        if (!bg && !nodes.some((n) => n.floor === floor)) {
          ctx.fillStyle = "#b9d9df";
          ctx.fillText(t("No plan recorded for this level"), 400, 225);
        }
      }
      $2("liftOnly").checked = avoidStairs;
      $2("liftOnly").onchange = (e) => {
        avoidStairs = e.target.checked;
        if (path.length) trace();
      };
      function trace() {
        playToken++;
        if (start2 === end || !nodes[start2] || !nodes[end]) return notice("Select two different points.");
        path = floorPath(plan, start2, end, $2("liftOnly").checked);
        draw();
        $2("walkthrough").innerHTML = path.length ? path.map((i) => '<button data-level="' + nodes[i].floor + '">L' + nodes[i].floor + " · " + esc(nodes[i].label) + "</button>").join(" → ") : "No connection recorded.";
        if (path.length) {
          const m2 = indoorMeasure(plan, path);
          $2("walkthrough").append(document.createTextNode(m2 == null ? " · Set grid widths and level heights for distance." : " · ~" + m2.toFixed(1) + " m including vertical rise"));
        }
        $2("walkthrough").onclick = (e) => {
          if (e.target.dataset.level) {
            floor = +e.target.dataset.level;
            render();
            trace();
          }
        };
      }
      $2("animatePath").onclick = () => {
        if (!path.length) trace();
        if (!path.length || !$2("walkthrough").childElementCount) return;
        if (reduced) return notice("Select a step to change floors.");
        const savedPath = path.slice();
        let stop = ++playToken;
        let i = 0, since = performance.now(), currentFloor = floor;
        function frame2(now) {
          if (stop !== playToken || !c.isConnected || !c.closest("dialog")?.open) return;
          const a = nodes[savedPath[i]], b = nodes[savedPath[i + 1]] || a;
          if (a.floor !== currentFloor || sceneMode) {
            floor = currentFloor = a.floor;
            sceneMode = false;
            render();
            trace();
            stop = playToken;
          }
          const pos = Math.min(1, (now - since) / 1100);
          const [x, y] = xy2(a), [u, v] = xy2(b);
          const pen = $2("floorMap").getContext("2d");
          repaint();
          pen.beginPath();
          pen.arc(x + (u - x) * (a.floor === b.floor ? pos : 0), y + (v - y) * (a.floor === b.floor ? pos : 0), 11, 0, 7);
          pen.fillStyle = "#fc583d";
          pen.fill();
          if (a.floor !== b.floor) {
            const up = b.floor > a.floor ? 1 : -1;
            pen.save();
            pen.fillStyle = "#103048";
            pen.fillRect(250, 100, 300, 260);
            pen.fillStyle = "#99f4d2";
            if (a.kind === "Lift") {
              pen.fillRect(330, 200 - up * (pos - 0.5) * 140, 140, 60);
            } else for (let j = 0; j < 7; j++) pen.fillRect(284 + j * 30, 218 - up * (j - 3 - pos) * 24, 31, 12);
            pen.fillStyle = "white";
            pen.fillText(a.kind + " · L" + a.floor + " → L" + b.floor, 400, 338);
            pen.restore();
          }
          if (pos >= 1) {
            i++;
            since = now;
          }
          if (i < savedPath.length) requestAnimationFrame(frame2);
        }
        requestAnimationFrame(frame2);
      };
      function change(n) {
        tools.pts = [];
        tools.proposed = [];
        tools.mode = tools.first = null;
        linkStart = null;
        floor = Math.max(-5, Math.min(60, n));
        render();
        if (path.length) trace();
      }
      $2("block").onchange = (e) => {
        building = buildings.find((p) => p.id == e.target.value);
        load();
      };
      $2("outdoor").onclick = () => route(building);
      $2("lower").onclick = () => change(floor - 1);
      $2("higher").onclick = () => change(floor + 1);
      function resetTrace() {
        playToken++;
        path = [];
        $2("walkthrough").textContent = "";
        draw();
      }
      $2("nodeA").onchange = (e) => {
        start2 = +e.target.value;
        resetTrace();
      };
      $2("nodeB").onchange = (e) => {
        end = +e.target.value;
        resetTrace();
        render();
      };
      $2("find").onclick = trace;
      $2("roomQuery").oninput = (e) => {
        const q = e.target.value.toLowerCase().trim();
        $2("roomResults").innerHTML = q ? items.filter(([i, text]) => text.toLowerCase().includes(q)).slice(0, 12).map(([i, text]) => '<button data-dest="' + i + '">' + esc(text) + "</button>").join("") || "No matching rooms" : "";
      };
      $2("roomResults").onclick = (e) => {
        if (e.target.dataset.dest) {
          end = +e.target.dataset.dest;
          floor = nodes[end].floor;
          path = [];
          render();
          if (start2 !== end) trace();
        }
      };
      const mouse = (e) => {
        let b = canvas.getBoundingClientRect();
        return { x: Math.min(0.98, Math.max(0.02, (e.clientX - b.left) / b.width)), y: Math.min(0.95, Math.max(0.05, (e.clientY - b.top) / b.height)) };
      };
      canvas.onpointerdown = (e) => {
        if (!$2("draft").open || sceneMode) return;
        let pt2 = mouse(e);
        if (design.tap(pt2)) return;
        if (tools.mode === "wall") {
          if (!tools.first) {
            tools.first = pt2;
            notice("Tap the second endpoint");
            return;
          }
          if ((plan.walls || []).length >= 2e3) return notice("Wall limit reached");
          (plan.walls ?? (plan.walls = [])).push({ floor, a: tools.first, b: pt2 });
          tools.first = tools.mode = null;
          save();
          return;
        }
        if (tools.mode === "door") {
          if (nodes.length >= 500) return notice("Point limit reached");
          nodes.push({ ...pt2, floor, kind: "Door", label: autoLabel(floor, "Door") });
          tools.mode = null;
          end = nodes.length - 1;
          save();
          return;
        }
        if (drawing && tools.snap && nodes[linkStart]?.floor === floor) {
          const prior = nodes[linkStart];
          if (Math.abs(prior.x - pt2.x) < 0.02) pt2.x = prior.x;
          if (Math.abs(prior.y - pt2.y) < 0.035) pt2.y = prior.y;
          for (const [a, b] of plan.links) if (nodes[a].floor === floor && nodes[b].floor === floor) {
            const [x, y] = xy2(nodes[a]), [u, v] = xy2(nodes[b]), [q, r] = xy2(pt2);
            const k = ((q - x) * (u - x) + (r - y) * (v - y)) / ((u - x) ** 2 + (v - y) ** 2);
            if (k > 0 && k < 1 && Math.hypot(x + k * (u - x) - q, y + k * (v - y) - r) < 10) {
              pt2 = { x: (x + k * (u - x)) / 800, y: (y + k * (v - y)) / 460 };
              break;
            }
          }
        }
        drag = nodes.findIndex((n) => n.floor === floor && Math.hypot((n.x - pt2.x) * 800, (n.y - pt2.y) * 460) < 22);
        if (drawing) {
          if (plan.links.length >= 2e3 || nodes.length >= 500) return notice("Plan limit reached");
          const index = drag < 0 ? nodes.push({ ...pt2, label: autoLabel(floor, "Corridor"), kind: "Corridor", floor }) - 1 : drag;
          drag = -1;
          if (nodes[linkStart]?.floor === floor && linkStart !== index && !plan.links.some((x) => x.includes(linkStart) && x.includes(index))) plan.links.push([linkStart, index]);
          linkStart = end = index;
          save();
          $2("draft").open = true;
          return;
        }
        if (drag >= 0) {
          if (e.isTrusted) canvas.setPointerCapture(e.pointerId);
          return;
        }
        let label = $2("room").value.trim() || autoLabel(floor, $2("nodeType").value);
        if (!label || nodes.length >= 500) return notice("Enter a point name first. Maximum 500 points.");
        nodes.push({ ...pt2, label, floor, kind: $2("nodeType").value });
        end = nodes.length - 1;
        save();
        $2("draft").open = true;
      };
      canvas.onpointermove = (e) => {
        if (drag >= 0) {
          Object.assign(nodes[drag], mouse(e));
          draw();
        }
      };
      canvas.onpointerup = canvas.onpointercancel = () => {
        if (drag >= 0) {
          drag = -1;
          save();
          $2("draft").open = true;
        }
      };
      $2("join").onclick = () => {
        if (plan.links.some((l) => l.includes(start2) && l.includes(end))) return;
        plan.links.push([start2, end]);
        try {
          save();
        } catch (e) {
          plan.links.pop();
          notice(e.message);
        }
      };
      $2("unlink").onclick = () => {
        plan.links = plan.links.filter((l) => !l.includes(start2) || !l.includes(end));
        save();
      };
      $2("removeNode").onclick = () => {
        if (!nodes[end] || !confirm(t("Remove this point and its links?"))) return;
        plan.links = plan.links.filter((l) => !l.includes(end)).map((l) => l.map((i) => i > end ? i - 1 : i));
        nodes.splice(end, 1);
        start2 = end = 0;
        save();
      };
      $2("exportPlan").onclick = () => download("SIET-" + building.id + "-floors.json", JSON.stringify({ ...plan, building: building.id }));
      const replace = (text) => {
        let p = check(JSON.parse(text));
        if (p.building != null && p.building !== building.id) throw Error("Wrong building");
        if (nodes.length && !confirm(t("Replace the local draft?"))) return false;
        plan = p;
        start2 = end = 0;
        floor = nodesLevel();
        save();
        return true;
      };
      const nodesLevel = () => plan.nodes[0]?.floor ?? 0;
      $2("importPlan").onchange = async (e) => {
        try {
          const file = e.target.files[0];
          if (file.size > 15e5) throw Error("File too large");
          replace(await file.text());
        } catch (e2) {
          notice(e2.message);
        }
      };
      if (hosted) {
        $2("loadPlan").onclick = async () => {
          try {
            const r = await call("floor", { place: building.id });
            if (!r) return notice("No campus plan published yet.");
            if (canvas.isConnected && replace(r.body)) stamp = r.stamp;
          } catch (e) {
            notice(e.message);
          }
        };
        $2("publishPlan").onclick = async () => {
          try {
            if (!nodes.length || !confirm(t("Publish this unverified plan to visitors?"))) return;
            stamp = await call("publish-floor", { place: building.id, body: JSON.stringify(plan), stamp });
            notice("Campus draft published");
          } catch (e) {
            notice(e.message);
          }
        };
      }
      draw();
    }
    load();
  }

  // explore-campus/tools/tools.mjs
  function campusTools(api) {
    const { data, places, s, esc, name, options, post, pack: pack2, map, state, choose } = api;
    const $2 = (q) => document.querySelector(q), hub = $2("#hub"), at2 = (id) => places.find((p) => p.id == id);
    let cleanup = () => {
    }, user, guest = false, group = [], base = "32", tripIndex = 0, share, shareTimer;
    const key2 = vaultPrefix() + "atlas.ten." + (pack2 ? "local" : location.host), fresh = () => ({ favs: [], history: [], schedule: [], board: [], receipts: [], prefs: {} });
    const read = () => {
      try {
        return { ...fresh(), ...JSON.parse(localStorage.getItem(key2)) };
      } catch {
        return fresh();
      }
    };
    user = read();
    function save() {
      if (guest) return;
      try {
        localStorage.setItem(key2, JSON.stringify(user));
      } catch {
        notice("Browser storage blocked. Changes last until reload.");
      }
    }
    const L = (en, kn, hi) => state().kn ? kn : state().hi ? hi : en;
    const links = { place: ["Place & QR", "ಸ್ಥಳ ಮತ್ತು ಕ್ಯೂಆರ್", "स्थान और QR"], near: ["Nearby", "ಹತ್ತಿರ", "आसपास"], ask: ["Classic search", "ಪ್ರಶ್ನೆ ಕೇಳಿ", "एटलस से पूछें"], trip: ["Plan stops", "ಪ್ರಯಾಣ", "यात्रा योजना"], drive: ["Parking", "ಪಾರ್ಕಿಂಗ್", "पार्किंग"], guide: ["Campus tour", "ಪರಿಸರ ಪ್ರವಾಸ", "परिसर भ्रमण"], scan: ["Scan QR", "ಸ್ಕ್ಯಾನ್ ಮಾಡಿ", "QR स्कैन"], ar: ["Camera guide", "ಕ್ಯಾಮೆರಾ", "कैमरा"], student: ["My day", "ನನ್ನ ದಿನ", "मेरा दिन"], saved: ["Saved places", "ಉಳಿಸಿದ ಸ್ಥಳ", "सहेजे स्थान"], hostel: ["Hostels", "ವಸತಿ ನಿಲಯ", "छात्रावास"], floors: ["Floor studio", "ಮಹಡಿಗಳು", "मंज़िलें"], board: ["Notice board", "ಸೂಚನೆಗಳು", "सूचनाएँ"], safety: ["Safety & help", "ಸಹಾಯ", "सहायता"], location: ["Share location", "ಸ್ಥಳ ಹಂಚಿಕೆ", "स्थान साझा करें"], look: ["Map & language", "ನಕ್ಷೆ ಮತ್ತು ಭಾಷೆ", "मानचित्र और भाषा"], sim: ["Route simulator", "ಮಾರ್ಗ ಮಾದರಿ", "मार्ग मॉडल"], site: ["Campus services", "ಸೇವೆಗಳು", "सेवाएँ"] };
    Object.assign(links, { signals: ["GPS & trips", "ಜಿಪಿಎಸ್ ಮತ್ತು ಪ್ರಯಾಣ", "GPS और यात्रा"], display: ["3D controls", "3D ನಿಯಂತ್ರಣ", "3D नियंत्रण"], shareRoute: ["Share route", "ಮಾರ್ಗ ಹಂಚಿ", "मार्ग साझा करें"], backup: ["App & backup", "ಆ್ಯಪ್ ಮತ್ತು ನಕಲು", "ऐप और बैकअप"], pinMap: ["Drop a pin", "ಗುರುತು ಇರಿಸಿ", "पिन लगाएँ"], insights: ["My activity", "ನನ್ನ ಚಟುವಟಿಕೆ", "मेरी गतिविधि"] });
    const title = (id) => L(...links[id]);
    const icons = ["⌖", "◎", "?", "⇢", "P", "◈", "▦", "◉", "◷", "☆", "⌂", "▤", "☷", "+", "↗", "◐", "▷", "≡", "◌", "◫", "↗", "⇩", "⊕", "◴"];
    const btn = (action, text, cl = "") => '<button type="button" class="' + cl + '" data-do="' + esc(action) + '">' + esc(text) + "</button>";
    const list = (items, extra = () => "", prefix = "go") => items.length ? items.map((p) => btn(prefix + ":" + p.id, name(p) + extra(p), "item")).join("") : "<p>No places yet.</p>";
    const sel = (id, items, value, label = "") => "<label>" + esc(label) + '<select id="' + id + '">' + options(items, value) + "</select></label>";
    const picker = (id, value, label = "", items = places) => sel(id, items.map((p) => [p.id, name(p)]), value, label);
    const field = (id, ph, value = "", type = "text") => "<label>" + esc(ph) + '<input type="' + type + '" id="' + id + '" maxlength="120" value="' + esc(value) + '"></label>';
    const note = (t) => "<p>" + esc(t) + "</p>";
    const target = () => s.dest?.id > 0 ? s.dest : at2(8) || places[0], point = (p) => approach(p, edges(data.lines)).point;
    const freshPoint = () => s.position && Date.now() - state().lastFix < 25e3 && s.accuracy <= 25 ? s.position : null;
    const hosted = !pack2;
    const off = () => note("This copy runs locally. Connect to the full campus server to share updates with other visitors.");
    async function call(path, body = {}) {
      if (!hosted) throw Error("Open the server edition to use this tool.");
      const r = await post(path, body), obj = await r.json();
      if (!r.ok) throw Error(typeof obj === "string" ? obj : "Try again later");
      return obj;
    }
    function notice(x) {
      let el = $2("#toolStatus");
      if (el) el.textContent = x;
    }
    function cleanupNow() {
      cleanup();
      cleanup = () => {
      };
    }
    function close() {
      cleanupNow();
      hub.close();
    }
    hub.onclose = () => {
      if (!hub.open) cleanupNow();
    };
    const download = (filename, value, type = "application/json") => {
      let a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([value], { type }));
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
    };
    const actions = {};
    function open(tab = "home") {
      if (api.pack?.scene && ["display", "explore", "scene13"].includes(tab)) api.loadScene(true);
      s.dismiss?.();
      hub.classList.toggle("library", tab === "home");
      cleanupNow();
      hub.innerHTML = '<div class="hubTop">' + (tab === "home" ? "<small>SIET &nbsp; / &nbsp; V1</small>" : btn("back", "‹ " + L("Tools", "ಸಾಧನ", "साधन"))) + btn("close", "×", "dismiss") + "</div><h2>" + (tab === "home" ? L("Campus tools", "ಪರಿಸರ ಸಾಧನಗಳು", "परिसर साधन") : title(tab)) + '</h2><div id="content"></div><output role="status" id="toolStatus"></output>';
      if (!hub.open) hub.showModal();
      hub.scrollTop = 0;
      hub.setAttribute("aria-label", hub.querySelector("h2").textContent);
      hub.querySelector(".dismiss").setAttribute("aria-label", L("Close", "ಮುಚ್ಚಿ", "बंद करें"));
      const content = $2("#content");
      if (tab === "home") {
        content.innerHTML = '<input id="toolSearch" type="search" placeholder="Find a tool" aria-label="Find a tool"><div id="toolMatches" hidden></div><div id="toolGroups"><div class="stack">' + btn("place", s.dest ? name(s.dest) + " · QR ↗" : L("Find a destination", "ಸ್ಥಳ ಹುಡುಕಿ", "स्थान खोजें"), "selected") + btn("look", L("Display & language", "ಭಾಷೆ", "भाषा")) + "</div>" + next.home() + suite.home() + [0, 8, 14].map((start2, i) => "<h3>" + [L("Explore", "ಅನ್ವೇಷಿಸಿ", "खोजें"), L("Campus life", "ವಿದ್ಯಾರ್ಥಿ ಜೀವನ", "छात्र जीवन"), L("Utilities", "ಸೌಲಭ್ಯಗಳು", "सुविधाएँ")][i] + '</h3><div class="tiles">' + Object.keys(links).slice(start2, [8, 14, 24][i]).map((id, j) => '<button data-do="' + id + '"><i>' + icons[start2 + j] + "</i>" + title(id) + "</button>").join("") + "</div>").join("") + note((guest ? "Guest · " : user.profile ? user.profile + " · " : "") + (hosted ? "Campus server" : "Standalone") + " · " + places.length + " places · " + data.closed.length + " road closures") + "</div>";
        $2("#toolSearch").oninput = (e) => {
          const q = e.target.value.trim().toLowerCase(), results = $2("#toolMatches");
          results.hidden = !q;
          $2("#toolGroups").hidden = !!q;
          const hits = Object.keys(links).filter((k) => links[k].some((n) => n.toLowerCase().includes(q)));
          results.innerHTML = hits.map((k) => btn(k, title(k), "item")).join("") || note(api.t("No results"));
        };
      } else Promise.resolve(pages[tab](content)).catch((e) => notice(e.message));
    }
    $2("#tools").onclick = () => open();
    hub.onclick = async (e) => {
      let b = e.target.closest("[data-do]");
      if (!b) return;
      let [act, arg] = b.dataset.do.split(":");
      try {
        if (links[act]) return open(act);
        if (act === "close") return close();
        if (act === "back") return open();
        if (act === "go" && $2("#askText")) suite.searched($2("#askText").value);
        if (act === "go") {
          close();
          return choose(at2(arg));
        }
        await actions[act]?.(arg, b);
      } catch (err) {
        notice(err.message || "Unavailable. Try again.");
      }
    };
    const pages = {};
    function apply() {
      let pref = user.prefs;
      document.body.dataset.theme = pref.theme || "light";
      document.body.dataset.map = pref.palette || "classic";
      s.land = { forest: "#30664a", coast: "#416981", sand: "#897354" }[pref.palette];
      s.night = pref.sky === "night" || pref.sky === "auto" && [0, 1, 2, 3, 4, 5, 18, 19, 20, 21, 22, 23].includes((/* @__PURE__ */ new Date()).getHours());
      s.sky = pref.sky;
      if (["sunrise", "sunset"].includes(pref.sky) || pref.sky === "auto" && (/* @__PURE__ */ new Date()).getHours() === 18) s.night = false;
      for (const k of ["traffic", "motion", "fade", "noRoof", "stayAwake", "autoZoom"]) s[k] = pref[k] ?? ["motion", "autoZoom"].includes(k);
      document.body.classList.toggle("night", s.night);
      for (let k of ["smooth", "buzz", "eco", "landmarks"]) s[k] = !!pref[k];
      suite.update();
      s.parkPin = user.pin?.xy || null;
      map.draw();
    }
    pages.look = (c) => {
      let p = user.prefs;
      c.innerHTML = sel("locale", [["en", "English"], ["kn", "ಕನ್ನಡ"], ["hi", "हिन्दी"]], state().kn ? "kn" : state().hi ? "hi" : "en", "Language") + [["theme", ["light", "dark"], "Interface"], ["palette", ["classic", "forest", "coast", "sand"], "Map colours"], ["sky", ["day", "sunrise", "sunset", "night", "auto"], "Daylight"]].map(([k, arr, label]) => sel(k, arr.map((x) => [x, x]), p[k], label)).join("") + [["smooth", "Reduce small GPS jumps"], ["buzz", "Vibrate before turns"], ["landmarks", "Name landmarks at turns"], ["eco", "Battery saver · lower rendering and next GPS request precision"]].map(([k, label]) => '<label><input type="checkbox" id="' + k + '" ' + (p[k] ? "checked" : "") + "> " + label + "</label>").join("") + btn("apply", "Apply settings", "primary") + "<h3>Online layers</h3>" + note("Only campus coordinates are requested. These services need internet access.") + btn("sat", s.satellite || loadingTiles ? "Hide satellite" : "Satellite · Esri") + btn("weather", "Load campus weather") + btn("clearFx", "Clear effects") + '<div id="wx"></div>';
    };
    actions.apply = () => {
      for (let k of ["theme", "palette", "sky"]) user.prefs[k] = $2("#" + k).value;
      for (let k of ["smooth", "buzz", "eco", "landmarks"]) user.prefs[k] = $2("#" + k).checked;
      save();
      apply();
      api.language($2("#locale").value);
      open("look");
      notice("Saved");
    };
    let weatherRequest = 0, loadingTiles = null;
    actions.weather = async () => {
      const request = ++weatherRequest;
      try {
        const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=13.376&longitude=77.096&current=temperature_2m,precipitation,cloud_cover", { signal: AbortSignal.timeout(1e4) });
        if (!r.ok) throw Error("Weather unavailable");
        const a = (await r.json()).current;
        if (request !== weatherRequest) return;
        if (![a?.temperature_2m, a?.precipitation, a?.cloud_cover].every(Number.isFinite)) throw Error("Missing weather data");
        s.cloudy = a.cloud_cover > 60;
        const fx = $2("#weatherFx");
        fx.hidden = false;
        fx.className = a.precipitation > 0 ? "rain" : s.cloudy ? "overcast" : "sunny";
        fx.textContent = "Open-Meteo · " + a.temperature_2m + "°C · " + a.precipitation + " mm";
        notice(fx.textContent);
        map.draw();
      } catch (error) {
        if (request === weatherRequest) throw error;
      }
    };
    actions.clearFx = () => {
      weatherRequest++;
      $2("#weatherFx").hidden = true;
      s.cloudy = false;
      map.draw();
      notice("Weather effects off");
    };
    actions.sat = () => {
      if (s.satellite || loadingTiles) {
        loadingTiles?.cancel();
        s.satellite = null;
        $2("#credits")?.remove();
        map.draw();
        return open("look");
      }
      const n = 2 ** 17, tx = (lon) => (lon + 180) / 360 * n, ty = (lat) => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n;
      const origin = [tx(77.092), ty(13.378)], kx = tx(77.092 + 1 / 108320) - origin[0], ky = ty(13.378 - 1 / 110635) - origin[1];
      const tiles = [];
      for (let x = Math.floor(origin[0]); x <= Math.floor(origin[0] + kx * 855); x++) for (let y = Math.floor(origin[1]); y <= Math.floor(origin[1] + ky * 550); y++) {
        let img = new Image();
        tiles.push({ img, x, y });
      }
      const paint = (ctx2, proj) => {
        for (let { img, x, y } of tiles) if (img.naturalWidth) {
          let start2 = [(x - origin[0]) / kx, (y - origin[1]) / ky], a = proj(start2), b = proj([start2[0] + 1 / kx, start2[1]]), d = proj([start2[0], start2[1] + 1 / ky]);
          ctx2.save();
          ctx2.transform(b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1], ...a);
          ctx2.drawImage(img, 0, 0, 1.002, 1.002);
          ctx2.restore();
        }
      };
      $2("#credits")?.remove();
      const link = document.createElement("a");
      link.id = "credits";
      link.setAttribute("role", "status");
      link.textContent = "Loading satellite imagery…";
      document.body.append(link);
      close();
      api.view(false);
      map.draw();
      let remaining = tiles.length;
      const cancel = () => {
        clearTimeout(timer);
        for (const { img } of tiles) img.onload = img.onerror = null;
        loadingTiles = null;
      };
      const finish = (success) => {
        if (loadingTiles?.cancel !== cancel) return;
        cancel();
        if (success) {
          s.satellite = paint;
          link.removeAttribute("role");
          link.textContent = "Imagery © Esri, Maxar, Earthstar Geographics & GIS community";
          link.href = "https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9";
          link.target = "_blank";
          link.rel = "noopener";
        } else {
          link.textContent = "Imagery unavailable · using plan";
          setTimeout(() => link.remove(), 6500);
        }
        map.draw();
      };
      const timer = setTimeout(() => finish(false), 12e3);
      loadingTiles = { cancel };
      for (const { img, x, y } of tiles) {
        img.onload = () => {
          if (--remaining === 0) finish(true);
        };
        img.onerror = () => finish(false);
        img.src = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/" + y + "/" + x;
      }
    };
    const code = (p) => hosted ? location.origin + "/#place=" + p.id : "SIET:" + p.id;
    function qr(p) {
      let q = new window.AtlasQR(-1, 1);
      q.addData(typeof p === "string" ? p : code(p));
      q.make();
      const size = q.getModuleCount(), canvas = $2("#qr"), ctx2 = canvas.getContext("2d");
      canvas.width = canvas.height = (size + 8) * 8;
      ctx2.fillStyle = "white";
      ctx2.fillRect(0, 0, canvas.width, canvas.height);
      ctx2.fillStyle = "#081828";
      for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) if (q.isDark(i, j)) ctx2.fillRect((4 + j) * 8, (4 + i) * 8, 8, 8);
    }
    async function shareText(text) {
      if (navigator.share) await navigator.share({ text });
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        notice("Copied");
      } else notice(text);
    }
    let selected;
    function placeCard(c, p) {
      selected = p;
      let photos = p.photos.map((n) => '<button data-do="photo:' + Number(n) + '"><img alt="' + esc(name(p)) + '" src="' + esc(api.photoURL(n)) + '"></button>').join("");
      c.innerHTML = picker("placePick", p.id) + note(p.description || p.kind) + '<div class="stack">' + btn("go:" + p.id, "Directions", "selected") + btn("star", user.favs.includes(p.id) ? "★ Saved" : "☆ Save") + btn("anchor", "Start here") + (p.kind === "building" ? btn("floors", "Floors") : "") + '</div><div class="gallery">' + photos + '</div><div class="pair"><canvas id="qr" aria-label="Destination QR"></canvas><div>' + note(code(p)) + btn("sharePlace", "Share") + btn("downloadQR", "Save QR") + "</div></div>" + note(hosted ? "Visitors need access to this server." : "The code works in Tools › Scan QR. The shared map link opens the estimated outdoor approach.");
      $2("#placePick").onchange = (e) => placeCard(c, at2(e.target.value));
      qr(p);
    }
    pages.place = (c) => placeCard(c, target());
    actions.anchor = () => {
      close();
      api.startAt(selected);
    };
    actions.downloadQR = () => {
      let a = document.createElement("a");
      a.href = $2("#qr").toDataURL();
      a.download = "SIET-" + selected.id + ".png";
      a.click();
    };
    actions.photo = (n) => {
      let v = $2("#viewer");
      v.querySelector("img").src = api.photoURL(n);
      v.querySelector("p").textContent = name(selected);
      v.showModal();
    };
    actions.star = () => {
      user.favs = user.favs.includes(selected.id) ? user.favs.filter((i) => i !== selected.id) : [...user.favs, selected.id];
      save();
      placeCard($2("#content"), selected);
    };
    actions.sharePlace = () => shareText(name(selected) + " · " + code(selected) + (hosted ? "" : " https://maps.google.com/?q=" + gps(point(selected)).join(",")));
    pages.saved = (c) => c.innerHTML = "<h3>Favourites</h3>" + list(user.favs.map(at2).filter(Boolean)) + "<h3>Recent</h3>" + list(user.history.map(at2).filter(Boolean)) + btn("clearHistory", "Clear history");
    actions.clearHistory = () => {
      user.history = [];
      save();
      open("saved");
    };
    pages.hostel = (c) => c.innerHTML = note("Check entry restrictions before visiting.") + list(places.filter((p) => /hostel|mess|quarters|^obh|^nbh/i.test(p.name)));
    actions.gpsOn = () => {
      close();
      api.locate();
    };
    function suggest(text) {
      const words = text.toLowerCase().replace(/[?.,!]/g, " ").split(/\s+/).filter((x) => x.length > 1 && !["how", "do", "i", "the", "where", "is", "can", "find", "near", "take", "me", "to", "please", "show", "go", "from", "get", "कहाँ", "है", "ಎಲ್ಲಿ"].includes(x));
      const rank = (p) => {
        let tags = [p.name, p.kn, p.hindi, p.alias, p.kind, p.description, ...(p.gates || []).map((g) => g.label)].join(" ").toLowerCase();
        return words.reduce((w, k) => w + (p.name.toLowerCase().includes(k) ? 5 : tags.includes(k) ? 2 : 0), 0);
      };
      return places.map((p) => [p, rank(p)]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 6).map((x) => x[0]);
    }
    pages.ask = (c) => {
      c.innerHTML = field("askText", "Find a place or ask “Where is the canteen?”") + btn("mic", "Voice search") + btn("answer", "Find") + '<div id="matches"></div>' + note("Answers use the campus directory. Your browser may send speech to its voice service.");
      $2("#askText").oninput = actions.answer;
      $2("#askText").onkeydown = (e) => {
        if (e.key === "Enter") actions.answer();
      };
    };
    actions.answer = () => {
      let text = $2("#askText").value, items = [.../* @__PURE__ */ new Set([...suite.lookup(text), ...suggest(text)])];
      const cmd = text.trim().toLowerCase();
      const command = { "my location": "gpsOn", "ನನ್ನ ಸ್ಥಳ": "gpsOn", "मेरा स्थान": "gpsOn", "my routes": "journeys", "मेरे मार्ग": "journeys", "ನನ್ನ ಮಾರ್ಗಗಳು": "journeys", "nearby": "near", "ಹತ್ತಿರ": "near", "आसपास": "near" };
      if (Object.hasOwn(command, cmd)) {
        $2("#matches").innerHTML = btn(command[cmd], text, "primary");
        return;
      }
      const find = (q) => places.find((p2) => [p2.name, p2.kn, p2.hindi].some((n) => n?.toLowerCase() === q.trim().toLowerCase())) || suggest(q)[0] || closeNames(places, q)[0];
      const asked = routeCommand(text, find);
      if (asked) {
        $2("#matches").innerHTML = btn("pair:" + asked[0].id + "-" + asked[1].id, name(asked[0]) + " → " + name(asked[1]), "primary");
        return;
      }
      if (!items.length) items = closeNames(places, text);
      let p = items[0];
      let from = state().origin, answer = "";
      if (p) {
        answer = name(p) + " · " + (p.description || p.kind);
        if (from && from.id !== p.id) {
          let path = api.runTrip(from, p).paths[0];
          if (path) answer += " · about " + Math.round(length(path)) + " m on foot, " + Math.ceil(length(path) / 78) + " min";
        }
      }
      $2("#matches").innerHTML = p ? note(answer) + list(items) : note("Try a campus name, hostel, parking, sport or hospital.");
    };
    actions.pair = (arg) => {
      const [a, b] = arg.split("-").map(at2);
      close();
      api.manual(a, b);
    };
    actions.mic = () => {
      let Voice = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Voice) throw Error("Voice search unavailable in this browser. Type a place instead.");
      let v = new Voice();
      v.lang = document.documentElement.lang + "-IN";
      v.onresult = (e) => {
        if ($2("#askText")) {
          $2("#askText").value = e.results[0][0].transcript;
          suite.searched($2("#askText").value);
          actions.answer();
          notice("");
        }
      };
      v.onerror = (e) => notice("Voice unavailable · " + e.error);
      v.start();
      notice("Listening…");
      cleanup = () => v.abort();
    };
    function schematic(canvas, paths, marker) {
      const ctx2 = canvas.getContext("2d");
      canvas.width = 890;
      canvas.height = 530;
      const line = (pts, col, w, fill = false) => {
        ctx2.beginPath();
        pts.forEach((p) => ctx2.lineTo(...p));
        ctx2.lineWidth = w;
        ctx2.strokeStyle = ctx2.fillStyle = col;
        fill ? ctx2.fill() : ctx2.stroke();
      };
      for (let p of data.places) if (["boundary", "building", "sports"].includes(p.kind)) line(p.pts, p.kind === "boundary" ? "#18453f" : "#678890", 1, true);
      for (let l of data.lines) line(l, "#9eb8bd", 4);
      for (let [i, path] of paths.entries()) {
        line(path, i % 2 ? "#ffcc61" : "#38f2da", 7);
        for (let q of [path[0], path.at(-1)]) {
          ctx2.beginPath();
          ctx2.arc(...q, 8, 0, 7);
          ctx2.fillStyle = "#fff";
          ctx2.fill();
        }
      }
      if (marker) {
        ctx2.beginPath();
        ctx2.arc(...marker, 11, 0, 7);
        ctx2.fillStyle = "#ffb33c";
        ctx2.fill();
      }
    }
    const diagram = '<canvas id="scheme" aria-label="Campus route diagram"></canvas>';
    pages.trip = (c) => {
      let a = at2(base), total = 0, paths = [], html = "", ok = group.length > 0;
      for (let [i, id] of group.entries()) {
        let b = at2(id), path = api.runTrip(a, b).paths[0];
        if (path) {
          paths.push(path);
          total += length(path);
        } else ok = false;
        html += '<div draggable="true" data-stop="' + i + '" class="stack">' + btn("moveUp:" + i, "↑") + btn("moveDown:" + i, "↓") + btn("stage:" + i, i + 1 + ". " + name(b) + " · " + (path ? Math.round(length(path)) + " m" : "No route")) + btn("drop:" + i, "Remove") + "</div>";
        a = b;
      }
      c.innerHTML = picker("startTrip", base, "Walking from") + picker("stopTrip", target().id, "Next stop") + btn("addStop", "Add stop") + btn("resetTrip", "Clear") + (group.length > 1 ? btn("optimise", "Optimise stops") : "") + diagram + html + (ok ? note(Math.round(total) + " m · " + Math.ceil(total / 78) + " min on foot · select a leg for directions") + btn("stage:0", "Open first leg", "primary") : "");
      $2("#startTrip").onchange = (e) => {
        base = e.target.value;
        open("trip");
      };
      schematic($2("#scheme"), paths);
      if (group.length) c.insertAdjacentHTML("beforeend", btn("roundTrip", "Return to first place"));
      for (const b of c.querySelectorAll("[data-stop]")) {
        b.ondragstart = (e) => e.dataTransfer.setData("text/plain", "stop" + b.dataset.stop);
        b.ondragover = (e) => e.preventDefault();
        b.ondrop = (e) => {
          e.preventDefault();
          const k = e.dataTransfer.getData("text/plain").match(/^stop(\d+)$/);
          if (k) moveStop(+k[1], +b.dataset.stop);
        };
      }
    };
    function moveStop(i, j) {
      if (group[i] != null && group[j] != null) {
        group.splice(j, 0, ...group.splice(i, 1));
        $2("#legBar")?.remove();
        open("trip");
      }
    }
    actions.moveUp = (i) => moveStop(+i, +i - 1);
    actions.moveDown = (i) => moveStop(+i, +i + 1);
    actions.roundTrip = () => {
      if (group.length >= 12) throw Error("Up to 12 stops");
      if (group.at(-1) != base) group.push(+base);
      open("trip");
    };
    actions.addStop = () => {
      let n = +$2("#stopTrip").value;
      if (n === (group.at(-1) ?? +base)) throw Error("Select a different stop");
      if (group.length >= 12) throw Error("Up to 12 stops");
      group.push(n);
      open("trip");
    };
    actions.optimise = async () => {
      const ids = [+base, ...group], cost = [];
      for (const a of ids) {
        if (!$2("#startTrip")) return;
        notice("Optimising… " + (cost.length + 1) + " / " + ids.length);
        cost.push(ids.map((b) => {
          if (a === b) return 0;
          const path = api.runTrip(at2(a), at2(b)).paths[0];
          return path ? length(path) : Infinity;
        }));
        await new Promise((resolve) => {
          setTimeout(resolve, 0);
        });
      }
      if (ids.join() !== [+base, ...group].join() || !$2("#startTrip")) return;
      group = orderStops(group, cost);
      $2("#legBar")?.remove();
      open("trip");
      notice("Shortest stop order");
    };
    actions.drop = (i) => {
      $2("#legBar")?.remove();
      group.splice(+i, 1);
      open("trip");
    };
    actions.resetTrip = () => {
      $2("#legBar")?.remove();
      group = [];
      open("trip");
    };
    actions.stage = (i) => {
      tripIndex = +i;
      close();
      api.manual(at2(group[tripIndex - 1] ?? base), at2(group[i]));
      tripBar();
    };
    function tripBar() {
      $2("#legBar")?.remove();
      if (!group.length) return;
      let bar = document.createElement("div");
      bar.id = "legBar";
      bar.innerHTML = btn("route", "Leg " + (tripIndex + 1) + " / " + group.length) + (tripIndex < group.length - 1 ? btn("next", "Next →") : "") + btn("end", "End");
      $2("#tripContent").insertBefore(bar, $2("main"));
      bar.onclick = (e) => {
        let a = e.target.dataset.do;
        if (a === "route") open("trip");
        if (a === "next") actions.stage(tripIndex + 1);
        if (a === "end") bar.remove();
      };
    }
    pages.guide = (c) => {
      c.innerHTML = note("Walk between landmarks, explore each stop and use Ground preview for a moving view. These are modelled scenes.") + btn("tour:0", "Engineering orientation", "primary") + btn("tour:1", "Medical orientation", "primary") + list(places.filter((p) => p.kind === "gate" || p.kind === "fountain"));
    };
    actions.tour = (i) => {
      $2("#legBar")?.remove();
      base = i === "0" ? "32" : "33";
      group = (i === "0" ? [35, 8, 5, 6, 27] : [3, 21, 13, 15]).filter(at2);
      open("trip");
    };
    pages.sim = (c) => {
      c.innerHTML = picker("simA", 32, "Start") + picker("simB", target().id, "Destination") + sel("simMode", ["walk", "car", "bike", "cycle"].map((x) => [x, x]), "walk", "Travel mode") + field("pace", "Speed on foot · km/h", 4.7, "number") + diagram + '<label>Trip progress<input type="range" min="0" max="100" value="0" id="slider"></label><div id="model"></div>' + btn("playSim", "Play / pause") + note("Simulated progress only. GPS stays unchanged.");
      let timer;
      cleanup = () => clearInterval(timer);
      function update() {
        let a = at2($2("#simA").value), b = at2($2("#simB").value), mode = $2("#simMode").value;
        let r = journey(data, a, b, state().strict, mode), l = r.legs?.[0], path = r.paths[0], out = $2("#model");
        if (!path || length(path) < 1) {
          schematic($2("#scheme"), []);
          out.textContent = "Choose two connected places";
          $2("#slider").oninput = null;
          return;
        }
        const render = () => {
          let left = length(path) * Number($2("#slider").value) / 100, step = path[0], speed = Math.min(15, Math.max(1, +$2("#pace").value || 4.7)), m2 = 0;
          for (let [a2, b2] of edges([path])) {
            let n = dist(a2, b2);
            if (left <= n) {
              step = a2.map((v, i) => v + (b2[i] - v) * left / (n || 1));
              break;
            }
            left -= n;
            step = b2;
          }
          let drive = l ? length(l.drive) : 0;
          m2 = (length(path) - drive) * 0.06 / speed + drive / (mode === "cycle" ? 150 : 210);
          schematic($2("#scheme"), [path], step);
          out.textContent = Math.round(length(path)) + " m · " + m2.toFixed(1) + " min · " + $2("#slider").value + "%" + (l?.walk.length ? " · includes parking and walk" : "");
        };
        $2("#slider").oninput = render;
        render();
      }
      c.querySelectorAll("select,#pace").forEach((el) => el.onchange = update);
      actions.playSim = () => {
        if (timer) {
          clearInterval(timer);
          timer = null;
          return;
        }
        let x = $2("#slider");
        if (+x.value === 100) x.value = 0;
        timer = setInterval(() => {
          x.value = +x.value + 1;
          x.oninput?.();
          if (+x.value === 100) {
            clearInterval(timer);
            timer = null;
          }
        }, 100);
      };
      update();
    };
    pages.drive = (c) => {
      let pin = user.pin, xy2 = pin?.xy, pt2 = freshPoint();
      c.innerHTML = btn("go:4", "Campus parking") + btn("parkHere", "Save my GPS position") + btn("gpsOn", "Enable GPS") + (pin ? diagram + note("Parked · " + new Date(pin.date).toLocaleString() + " · ±" + pin.accuracy + " m" + (pt2 ? " · " + Math.round(dist(xy2, pt2)) + " m straight line" : "")) + btn("findCar", "Show pin on map") + btn("eraseCar", "Remove pin") : "") + note("The yellow pin is stored on this device until removed. Check parking permissions.");
      if (pin) schematic($2("#scheme"), [], xy2);
    };
    actions.parkHere = () => {
      if (!freshPoint()) throw Error("A recent campus GPS reading within ±25 m is needed.");
      user.pin = { xy: freshPoint(), date: Date.now(), accuracy: Math.ceil(s.accuracy) };
      save();
      apply();
      open("drive");
    };
    actions.findCar = () => {
      close();
      api.view(false);
      map.fit([user.pin.xy, ...freshPoint() ? [freshPoint()] : []]);
    };
    actions.eraseCar = () => {
      delete user.pin;
      save();
      apply();
      open("drive");
    };
    const day = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    pages.student = (c) => {
      let now = /* @__PURE__ */ new Date();
      const agenda = user.schedule.map((x, i) => {
        let d = nextEntry(x, now);
        return { ...x, d, i };
      }).sort((a, b) => a.d - b.d);
      const conflicts = clashes(user.schedule);
      let next2 = agenda.find((x) => x.d >= now && x.type === "Class");
      c.innerHTML = field("nickname", "Display name", user.profile) + btn("profile", "Save profile") + btn("guest", guest ? "Leave guest mode" : "Use as guest") + note(guest ? "Temporary session. Leaving discards guest entries." : "Saved on this device. Guest mode hides your personal lists.") + (next2 ? btn("go:" + next2.place, "Next class · " + next2.title + " → " + name(at2(next2.place)), "primary") : "") + agenda.map((x) => '<div class="card">' + (conflicts.has(x.i) ? '<strong class="warn">Schedule conflict</strong><br>' : "") + esc(x.type + " · " + x.title) + "<br>" + esc((x.repeat ? day[x.day] + " · " : "") + x.d.toLocaleString()) + "<br>" + btn("go:" + x.place, name(at2(x.place))) + btn("removeEvent:" + x.i, "Remove") + "</div>").join("") + "<h3>Add to schedule</h3>" + sel("kind", ["Class", "Exam", "Event"].map((x) => [x, x]), "Class") + field("subject", "Title") + field("when", "Local date and time", "", "datetime-local") + picker("venue", target().id, "Venue") + field("duration", "Duration in minutes", 60, "number") + '<label><input id="repeat" type="checkbox"> Repeat weekly</label>' + btn("addEvent", "Save to timetable", "primary");
    };
    actions.profile = () => {
      user.profile = $2("#nickname").value.trim();
      save();
      open("student");
    };
    actions.guest = () => {
      if (share || pendingShare) throw Error("Stop location sharing first");
      connection = null;
      guest = !guest;
      user = guest ? fresh() : read();
      suite.clear();
      next.clear();
      group = [];
      $2("#legBar")?.remove();
      api.guest();
      apply();
      s.refresh16?.();
      open("student");
    };
    actions.addEvent = () => {
      let date = $2("#when").value, title2 = $2("#subject").value.trim(), d = new Date(date);
      if (!title2 || !Number.isFinite(+d)) throw Error("Enter a title and valid time");
      user.schedule.push({ duration: Math.max(1, Math.min(1440, Math.round(+$2("#duration").value) || 60)), date, title: title2, day: d.getDay(), time: date.slice(11), type: $2("#kind").value, place: +$2("#venue").value, repeat: $2("#repeat").checked });
      save();
      open("student");
    };
    actions.removeEvent = (i) => {
      user.schedule.splice(+i, 1);
      save();
      open("student");
    };
    const pub = (p) => '<div class="card"><small>' + esc(p.kind) + (p.whenAt ? " · " + esc(new Date(p.whenAt).toLocaleString()) : "") + "</small><p>" + esc(p.body) + "</p>" + btn("go:" + p.place, "→ " + name(at2(p.place))) + "</div>";
    pages.board = async (c) => {
      c.innerHTML = sel("postType", ["Lost", "Found", ...hosted ? [] : ["Event", "Notice", "Announcement"]].map((x) => [x, x])) + picker("postVenue", target().id) + field("postBody", "Message · avoid personal details") + (hosted ? "" : field("localTime", "Event date, if applicable", "", "datetime-local")) + btn("sendBoard", hosted ? "Submit for moderation" : "Save local post") + note(hosted ? "Approved posts become public." : "These entries stay on this device.") + '<div id="posts"></div>';
      let items = hosted ? (await call("news")).board : user.board;
      c.querySelector("#posts").innerHTML = items.length ? items.filter((r) => at2(r.place)).map((r, i) => pub(r) + (hosted ? "" : btn("eraseBoard:" + i, "Remove"))).join("") : note("No notices yet.");
    };
    actions.eraseBoard = (i) => {
      user.board.splice(+i, 1);
      save();
      open("board");
    };
    actions.sendBoard = async () => {
      let b = { body: $2("#postBody").value.trim(), place: +$2("#postVenue").value, kind: $2("#postType").value, whenAt: $2("#localTime")?.value || "" };
      if (!b.body) throw Error("Add a message");
      if (hosted) {
        let r = await call("board", b);
        notice("Post #" + r.id + " · " + r.state);
        $2("#postBody").value = "";
      } else {
        user.board.unshift(b);
        save();
        open("board");
      }
    };
    pages.safety = (c) => {
      c.innerHTML = field("contact", "Trusted contact number", user.contact, "tel") + btn("contactSave", "Save contact") + (user.contact ? '<div class="stack"><a class="item" href="tel:' + esc(user.contact) + '">Open dialler</a>' + btn("sos", "Share SOS message") + "</div>" : "") + note("You choose the recipient and confirm sending. No emergency service is contacted automatically.") + btn("go:3", "Hospital") + "<h3>Report a hazard</h3>" + picker("issuePlace", target().id) + field("issueBody", "Obstruction or hazard") + btn("hazard", hosted ? "Submit hazard" : "Save hazard report") + user.receipts.map((r, i) => btn("track:" + i, "Check issue #" + r.id)).join("");
    };
    actions.contactSave = () => {
      let n = $2("#contact").value.replace(/[ -]/g, "");
      if (n && !/^\+?\d{3,15}$/.test(n)) throw Error("Check number");
      user.contact = n;
      save();
      open("safety");
    };
    actions.sos = () => {
      let xy2 = freshPoint();
      return shareText("I need help at SIET." + (xy2 ? " My approximate location (±" + Math.round(s.accuracy) + " m) https://maps.google.com/?q=" + gps(xy2).join(",") : " GPS unavailable."));
    };
    actions.hazard = async () => {
      let text = $2("#issueBody").value.trim();
      if (!text) throw Error("Describe the problem");
      let b = { text: "Hazard · " + text, id: +$2("#issuePlace").value };
      if (hosted) {
        let r = await call("report", b);
        receipt(r);
        open("safety");
        notice("Report #" + r.id + " submitted");
      } else {
        download("SIET-hazard.json", JSON.stringify(b));
        notice("Saved locally. No message sent.");
      }
    };
    function receipt(r) {
      if (r.tracking && hosted) {
        user.receipts.unshift(r);
        save();
      }
    }
    actions.track = async (i) => notice((await call("receipt", { tracking: user.receipts[i].tracking }))?.state || "No record");
    pages.site = async (c) => {
      c.innerHTML = note("SIET · Tumakuru · map record " + (data._rev || "embedded")) + data.closed.map((i) => note("Closed · segment " + i + " · " + (data.reasons?.[i] || "Check signs"))).join("") + (hosted ? '<a href="/admin.html">Staff sign-in ↗</a>' : off()) + note("Two perimeter gates. Access points are estimated. No evacuation guidance.");
      if (hosted) {
        let news = await call("news");
        c.append(document.createTextNode(news.site));
        for (let item of news.campuses) {
          let a = document.createElement("a");
          a.textContent = item.name;
          a.href = item.url;
          a.className = "item";
          c.append(a);
        }
      }
    };
    pages.location = (c) => {
      c.innerHTML = btn("once", "Share current GPS once") + btn("gpsOn", "Enable GPS") + note("A shared location can be forwarded. Live updates require a recent campus GPS fix, this tab open and the same campus server.") + (hosted ? share ? btn("sendURL", "Share live link") + btn("revoke", "Stop sharing") + note("Expires " + new Date(share.until).toLocaleTimeString()) : btn("beacon", "Start 15-minute sharing") : off()) + (s.peer ? btn("hidePeer", "Remove shared pin") : "");
    };
    actions.once = () => {
      if (!freshPoint()) throw Error("No fresh GPS fix");
      return shareText("SIET · ±" + Math.ceil(s.accuracy) + " m https://maps.google.com/?q=" + gps(freshPoint()).join(","));
    };
    let peerTimer, peerGeneration = 0, pendingShare;
    function clearPeer() {
      peerGeneration++;
      clearInterval(peerTimer);
      if (s.peer) {
        s.peer = null;
        map.draw();
      }
    }
    actions.hidePeer = () => {
      clearPeer();
      history.replaceState(null, "", location.pathname);
      open("location");
    };
    function clearShare() {
      pendingShare = null;
      clearInterval(shareTimer);
      share = null;
      $2("#liveBadge")?.remove();
    }
    actions.revoke = async () => {
      let old = share;
      clearShare();
      open("location");
      if (old) await call("beacon", { ...old, action: "stop" });
    };
    actions.beacon = async () => {
      if (share || pendingShare) return;
      if (!freshPoint()) throw Error("Enable GPS and wait for a fresh campus fix.");
      if (!isSecureContext) throw Error("Open the campus server over HTTPS.");
      if (!confirm(api.t("Share your approximate campus location with anyone who has the link for up to 15 minutes?"))) return;
      const token = {};
      pendingShare = token;
      cleanup = () => {
        if (pendingShare === token) pendingShare = null;
      };
      let session;
      try {
        session = await call("beacon", { action: "start" });
        if (pendingShare !== token || !freshPoint()) {
          await call("beacon", { ...session, action: "stop" });
          if (pendingShare === token) notice("Sharing cancelled. Check GPS.");
          return;
        }
      } finally {
        if (pendingShare === token) pendingShare = null;
      }
      share = session;
      let sending = false;
      const update = async () => {
        if (share !== session) return;
        if (session.until <= Date.now()) return clearShare();
        const point2 = freshPoint();
        if (!point2 || sending) return;
        sending = true;
        try {
          await call("beacon", { ...session, point: point2, action: "push" });
        } finally {
          sending = false;
        }
      };
      const badge = document.createElement("button");
      badge.id = "liveBadge";
      badge.textContent = "Sharing GPS · Manage";
      badge.onclick = () => open("location");
      $2("aside").prepend(badge);
      shareTimer = setInterval(() => update().catch(() => notice("Offline · sharing paused")), 8e3);
      open("location");
      await update();
    };
    actions.sendURL = () => {
      if (!share || share.until <= Date.now()) {
        clearShare();
        open("location");
        return;
      }
      return shareText(location.origin + "/#live=" + share.code);
    };
    addEventListener("pagehide", () => {
      if (share) {
        fetch("/api/beacon", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...share, action: "stop" }) }).catch(() => {
        });
      }
      clearShare();
      cleanupNow();
    });
    function decode(raw) {
      const room = String(raw).match(/^SIETROOM:(\d+):(\d+):(.+)$/);
      if (room && at2(room[1])?.kind === "building") {
        connection = { id: +room[1], start: +room[2], anchor: decodeURIComponent(room[3]) };
        open("floors");
        connection = null;
        return;
      }
      if (extras.routeHash(String(raw).split("#").at(-1))) return;
      let match = String(raw).trim().match(/^(?:SIET:|(?:https?:\/\/[^\s#]+)?#place=)?(\d+)$/i);
      let p = match && at2(match[1]);
      if (!p) throw Error("Unknown campus code");
      selected = p;
      cleanupNow();
      $2("#content").innerHTML = "<h3>" + esc(name(p)) + "</h3>" + note("Confirm that this sign matches your location. This sets a manual start.") + btn("anchor", "I am here", "primary") + btn("go:" + p.id, "Use as destination");
    }
    pages.scan = (c) => c.innerHTML = field("scanText", "Place code or link, e.g. SIET:8") + btn("parse", "Check code") + btn("camera", "Scan with camera") + "<video muted playsinline></video>";
    actions.parse = () => decode($2("#scanText").value);
    async function camera(scan) {
      if (scan && !window.BarcodeDetector) throw Error("Camera decoding unavailable. Use your phone scanner and paste the code.");
      if (!navigator.mediaDevices) throw Error("Camera access requires a supported secure browser.");
      const video = hub.querySelector("video");
      if (!video?.isConnected || !hub.open) return false;
      cleanupNow();
      let timer, stream, dead = false;
      const stop = () => {
        dead = true;
        clearTimeout(timer);
        stream?.getTracks().forEach((t) => t.stop());
        if (stream && video.srcObject === stream) video.srcObject = null;
      };
      cleanup = stop;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (dead || !video.isConnected || !hub.open) {
          stop();
          return false;
        }
        video.srcObject = stream;
        await video.play();
        if (dead || !video.isConnected || !hub.open) {
          stop();
          return false;
        }
        if (scan) {
          const reader = new BarcodeDetector({ formats: ["qr_code"] });
          const next2 = async () => {
            if (dead) return;
            try {
              const [r] = await reader.detect(video);
              if (r && !dead) return decode(r.rawValue);
            } catch (e) {
              if (!dead) notice(e.message);
            }
            if (!dead) timer = setTimeout(next2, 300);
          };
          next2();
        }
        return true;
      } catch (error) {
        const cancelled = dead;
        stop();
        if (!cancelled) throw error;
        return false;
      }
    }
    actions.camera = () => camera(true);
    pages.ar = (c) => {
      c.innerHTML = picker("arDest", target().id) + btn("arStart", "Open camera") + btn("gpsOn", "Enable GPS") + '<div id="lens"><video muted playsinline></video><b id="direction"></b></div>' + note("Experimental bearing to the selected entrance. It can point through walls. Follow the mapped path. Use outdoors while stationary.");
    };
    actions.arStart = async () => {
      if (!freshPoint()) throw Error("Wait for a recent GPS fix before opening the camera.");
      const video = hub.querySelector("video");
      if (window.DeviceOrientationEvent?.requestPermission) await DeviceOrientationEvent.requestPermission();
      if (!video?.isConnected || !hub.open || !await camera(false)) return;
      let heading, timer;
      const on2 = (e) => {
        if (Number.isFinite(e.webkitCompassHeading)) heading = e.webkitCompassHeading;
        else if (e.absolute && Number.isFinite(e.alpha)) heading = 360 - e.alpha;
      };
      for (let k of ["deviceorientationabsolute", "deviceorientation"]) addEventListener(k, on2);
      const update = () => {
        let pos = freshPoint(), label = $2("#direction");
        if (!label) return;
        if (!pos) {
          label.textContent = "Waiting for GPS";
          return;
        }
        let q = point(at2($2("#arDest").value)), bearing = (360 + Math.atan2(q[0] - pos[0], pos[1] - q[1]) * 180 / Math.PI) % 360;
        let delta = (bearing - (heading || 0) + 540) % 360 - 180;
        label.innerHTML = (heading == null ? "Compass unavailable · bearing " + Math.round(bearing) + "°" : '<span style="display:inline-block;transform:rotate(' + delta + 'deg)">↑</span> ' + (Math.abs(delta) < 12 ? "Ahead" : delta > 0 ? "Right" : "Left")) + " · " + Math.round(dist(pos, q)) + " m direct";
      };
      update();
      timer = setInterval(update, 500);
      let stop = cleanup;
      cleanup = () => {
        stop();
        clearInterval(timer);
        for (let k of ["deviceorientationabsolute", "deviceorientation"]) removeEventListener(k, on2);
      };
    };
    let connection;
    pages.floors = (c) => floorEditor(c, { buildings: places.filter((p) => p.kind === "building"), place: connection?.id || (selected || s.dest)?.id, name, esc, options, notice, hosted, call, download, guest, key: key2, qr, connection, reduced: s.reduced, t: api.t, route: (b, door) => {
      close();
      connection = door;
      if (door) b.gateIndex = door.gate;
      choose(b);
    } });
    function landmark(pt2) {
      let p = places.slice().sort((a, b) => dist(center(a), pt2) - dist(center(b), pt2))[0];
      return dist(center(p), pt2) < 46 ? " · " + name(p) : "";
    }
    async function hash() {
      clearPeer();
      if (extras.routeHash(location.hash.slice(1))) return;
      let q = new URLSearchParams(location.hash.slice(1));
      if (q.has("place") && at2(q.get("place"))) choose(at2(q.get("place")));
      if (q.has("live") && hosted) {
        const generation = peerGeneration;
        let first = true, busy = false;
        async function update() {
          if (busy || generation !== peerGeneration) return;
          busy = true;
          let r;
          try {
            r = await call("beacon", { action: "read", code: q.get("live") });
          } finally {
            busy = false;
          }
          if (generation !== peerGeneration) return;
          if (!r || !r.point || Date.now() - r.at > 3e4) {
            s.peer = null;
            map.draw();
            if (!r) clearInterval(peerTimer);
            if (first) {
              open("location");
              notice("Shared location expired or waiting for a fresh position.");
            }
            return;
          }
          s.peer = r.point;
          if (first) {
            api.view(false);
            map.fit([r.point]);
            first = false;
          }
          map.draw();
        }
        peerTimer = setInterval(() => update().catch(() => {
          if (generation === peerGeneration) {
            s.peer = null;
            map.draw();
          }
        }), 8e3);
        await update();
      }
    }
    function launch() {
      apply();
      portal(ctx);
      atlas16(ctx);
      hash().catch(() => {
      });
      addEventListener("hashchange", () => hash().catch(() => {
      }));
      if (!hosted) return;
      const rev = $2("#revision");
      let seen = false;
      setInterval(async () => {
        if (document.hidden || !navigator.onLine || seen) return;
        try {
          if (await call("version") === data._rev) return;
          seen = true;
          rev.hidden = false;
          rev.textContent = "Map changed · reload";
          rev.onclick = () => location.reload();
          if (state().active || s.dest) api.onUpdate();
          if (!s.dest && !hub.open && !$2("#query").value && !document.querySelector("dialog[open],details[open]") && !share && state().watch == null) location.reload();
        } catch {
        }
      }, 2e4);
    }
    const ctx = { api, pages, actions, at: at2, btn, field, sel, picker, list, note, notice, download, open, close, qr, shareText, apply, freshPoint, point, schematic, diagram, user: () => user, guest: () => guest, save, clean: (fn) => {
      cleanup = fn;
    }, links, key: key2, floors: (b) => {
      connection = null;
      selected = b;
      open("floors");
    }, stops: (ids) => {
      base = String(ids[0]);
      group = ids.slice(1);
      open("trip");
    }, sharing: () => !!share };
    const extras = extendTools(ctx), suite = addSuite(ctx), next = nextTools(ctx);
    return { next, suite, open, launch, landmark, receipt, door: () => connection, clearDoor: () => connection = null, stats: extras.stats, persist: save, recent: (p) => {
      selected = p;
      const counts = extras.stats().picks;
      counts[p.id] = (counts[p.id] || 0) + 1;
      user.history = [p.id, ...user.history.filter((i) => i !== p.id)].slice(0, 10);
      save();
    } };
  }

  // explore-campus/navigation/guidance.mjs
  function parkingTracker() {
    let closeAt = -Infinity, previous = null;
    function reset() {
      closeAt = -Infinity;
      previous = null;
    }
    function observe(data, leg, p, accuracy, speed, time) {
      if (!leg?.walk.length || accuracy > 25) {
        reset();
        return "drive";
      }
      const end = leg.drive.at(-1), gap2 = dist(p, end);
      if (gap2 < 6 && accuracy <= 8 && clearLine(p, end, data)) return "walk";
      if (gap2 <= Math.min(24, accuracy + 12) && clearLine(p, end, data)) closeAt = time;
      const walk = snap(p, edges([leg.walk])), drive = snap(p, edges([leg.drive]));
      const onFoot = walk.point && walk.d <= Math.min(12, accuracy + 4) && clearLine(p, walk.point, data);
      if (!onFoot || drive.d <= Math.max(10, accuracy) || drive.d - walk.d < 7 || speed > 3.5) {
        previous = null;
        return "drive";
      }
      const nearLot = time - closeAt <= 12e4;
      const progress = length(leg.walk.slice(0, leg.walk.indexOf(walk.e[0]) + 1)) + dist(walk.e[0], walk.point);
      const advancing = previous && time > previous.time && time - previous.time < 45e3 && progress - previous.progress >= 3;
      if (!previous || time - previous.time >= 45e3 || progress < previous.progress - 3) previous = { progress, time };
      if (advancing && (nearLot || Number.isFinite(speed) && speed >= 0 && speed <= 2.5)) return "walk";
      return "confirm";
    }
    return { reset, observe };
  }
  function canStartHere(data, p, accuracy, mode, strict) {
    const hit = snap(p, available(data, mode, strict));
    return !!hit.point && accuracy <= 25 && hit.d <= Math.min(18, Math.max(9, accuracy + 4)) && clearLine(p, hit.point, data);
  }

  // explore-campus/maps/outdoor/map.mjs
  function createMap(canvas, d, s, select) {
    const c = canvas.getContext("2d"), all = edges(d.lines);
    let w, h, z, ox, oy, angle = 0, tilt = 1, cx = 410, cy = 250, scale = 1, labels = [], hits = [], anim = 0;
    const small = () => innerWidth < 760;
    const rail = document.getElementById("mapButtons");
    let firstFrame = true, framed = null;
    function freeSpace() {
      const r = rail?.getBoundingClientRect(), box = canvas.getBoundingClientRect();
      if (!r?.width || r.bottom <= box.top || r.top >= box.bottom) return { left: 0, right: w };
      const before = r.left - box.left - 5, after = r.right - box.left + 5;
      if (Math.max(before, w - after) < 96) return { left: 0, right: w };
      return before >= w - after ? { left: 0, right: Math.min(w, before) } : { left: Math.max(0, after), right: w };
    }
    function camera(box, space) {
      const { left, right } = space;
      const base = Math.max(0.2, Math.min((w - 64) / 840, (h - 60) / 500));
      const k = Math.max(0.1, Math.min(15, (right - left - (small() ? 28 : 80)) / (box.width + 31) / base, h * 0.78 / (box.height + 31) / base));
      return [box.x + (w - right - left) / (2 * k * base), box.y, k];
    }
    function project2([x, y], height = 0) {
      x -= cx;
      y -= cy;
      return [ox + (x * Math.cos(angle) - y * Math.sin(angle)) * z, oy + ((x * Math.sin(angle) + y * Math.cos(angle)) * tilt - height * Math.sqrt(1 - tilt * tilt)) * z];
    }
    function move(x, y) {
      framed = null;
      y /= tilt;
      cx -= (x * Math.cos(angle) + y * Math.sin(angle)) / z;
      cy -= (-x * Math.sin(angle) + y * Math.cos(angle)) / z;
    }
    function shape(pts, fill, line, width = 1, close = true) {
      c.beginPath();
      pts.forEach(([x, y]) => c.lineTo(x, y));
      if (close) c.closePath();
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (line) {
        c.lineWidth = width;
        c.strokeStyle = line;
        c.stroke();
      }
    }
    function dot([x, y], r, color) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    }
    const elevation = (p) => tilt < 1 && p.kind === "building" ? p.height || 12.8 : 0;
    function facades(p, base, roof, active) {
      const walls = base.map((a, i) => [a, base[(i + 1) % base.length], roof[(i + 1) % base.length], roof[i]]);
      walls.sort((a, b) => a[0][1] + a[1][1] - b[0][1] - b[1][1]);
      for (const face of walls) {
        const [a, b, u, v] = face;
        const light = (b[0] - a[0]) * (b[1] - a[1]) > 0;
        shape(face, active ? light ? "#539dc6" : "#3178a2" : light ? "#bbafa1" : "#85939a", "#6d7e84", 0.6);
        if (!p.restricted) hits.push([face, p]);
        if (z < 1.4 || Math.abs(a[0] - b[0]) < 5) continue;
        const floors = p.floors || 4;
        for (let i = 0; i < floors; i++) {
          const edge = (a2, b2, r) => [a2[0], a2[1] + (b2[1] - a2[1]) * (i + r) / floors];
          shape([edge(a, v, 0.28), edge(b, u, 0.28), edge(b, u, 0.73), edge(a, v, 0.73)], light ? "#46667e" : "#284a61");
        }
      }
    }
    function draw() {
      if (canvas.hidden || !canvas.clientWidth) return;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      let ratio = Math.min(devicePixelRatio, 2);
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = w * ratio;
        canvas.height = h * ratio;
      }
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      ox = w / 2;
      oy = h / 2;
      if (framed) {
        const space = freeSpace(), layout = [w, h, space.left, space.right].join();
        if (layout !== framed.layout) {
          framed.layout = layout;
          anim++;
          const [x, y, k] = camera(framed, space);
          cx = x;
          cy = y;
          scale = k;
        }
      }
      if (firstFrame) {
        firstFrame = false;
        if (small() && h > w * 1.15) {
          angle = Math.PI / 2;
          cx = 435;
          cy = 220;
          scale = Math.min((w - 34) / 430, (h - 45) / 770) / Math.max(0.2, Math.min((w - 64) / 840, (h - 60) / 500));
        }
      }
      z = Math.max(0.2, Math.min((w - 64) / 840, (h - 60) / 500)) * scale;
      labels = [];
      hits = [];
      c.clearRect(0, 0, w, h);
      c.lineJoin = "round";
      c.lineCap = "round";
      let visible = d.places.filter((p) => !s.hidden.has(p.kind));
      const poly = (p) => p.pts.map((q) => project2(q));
      s.satellite?.(c, project2);
      shape(poly(d.places.find((p) => p.kind === "boundary")), s.satellite ? "#15424855" : s.land || "#337064", "#66bda7", 2);
      for (let p of visible.filter((p2) => ["park", "parking", "sports", "fountain"].includes(p2.kind))) {
        let pts = poly(p);
        shape(pts, { fountain: "#3bb5f4", park: "#55bf82", parking: "#728899", sports: p.appearance?.style === "basketball" ? "#bb7051" : "#498e72" }[p.kind], "#94cdb4");
        if (p.kind === "sports" && pts.length === 4) {
          let [a, b, u, v] = pts, mid = ([x, y], [r, t]) => [(x + r) / 2, (y + t) / 2];
          shape([mid(a, b), mid(u, v)], null, "#ffffff80");
          c.beginPath();
          c.ellipse(...project2(center(p)), dist(a, b) / 9, dist(a, b) * tilt / 9, 0, 0, 7);
          c.stroke();
        }
        hits.push([pts, p]);
      }
      for (let [kind, parts] of Object.entries(d.surfaces || {})) {
        if (s.hidden.has(kind) || s.satellite) continue;
        for (let rings of parts) {
          c.beginPath();
          for (let ring of rings) {
            ring.forEach((v, i) => i ? c.lineTo(...project2(v)) : c.moveTo(...project2(v)));
            c.closePath();
          }
          c.fillStyle = kind === "road" ? "#52626b" : "#dbbd92";
          c.fill("evenodd");
        }
      }
      if (!s.hidden.has("road")) {
        if (!d.surfaces || z < 0.65) {
          for (let [i, l] of all.entries()) if (!d.walkways.includes(i)) shape(l.map((q) => project2(q)), null, "#465762", Math.max(3, z * 6), false);
        }
        c.setLineDash([5, 6]);
        for (let [i, l] of all.entries()) if (!d.walkways.includes(i)) shape(l.map((q) => project2(q)), null, "#fffcdf", 1, false);
        c.setLineDash([]);
        for (let i of d.closed) shape(all[i].map((q) => project2(q)), null, "#ed4455", 5, false);
      }
      if (!s.hidden.has("paths")) for (let i of d.walkways) shape(all[i].map((q) => project2(q)), null, "#f1cc95", Math.max(2, z * 2.2), false);
      if (!s.hidden.has("wall")) for (let e of d.walls) shape(e.map((q) => project2(q)), null, "#f2ddaf", Math.max(2, z * 0.6), false);
      for (let o of d.openings) {
        if (!s.hidden.has("road")) shape([project2(o.point), project2(apron(o))], null, "#465762", Math.max(3, z * 6), false);
        if (o.official && s.hidden.has("entrances")) continue;
        if (o.official) {
          const shifted = (v) => project2(v.map((t, k) => t + o.arch[k] - o.center[k]));
          shape([shifted(o.left), shifted(o.right)], null, "#e28c32", 4, false);
          for (let v of [o.left, o.right]) dot(shifted(v), 3, "#ffdf90");
          let p = d.places.find((p2) => p2.kind === "gate" && d.openings[p2.opening] === o), [x, y] = project2(o.arch);
          if (p) hits.push([[[x - 9, y - 9], [x + 9, y - 9], [x + 9, y + 9], [x - 9, y + 9]], p]);
        }
      }
      let blocks = visible.filter((p) => p.kind === "building").sort((a, b) => project2(center(a))[1] - project2(center(b))[1]);
      for (let p of blocks) {
        const base = poly(p), height = elevation(p), active = s.dest === p;
        const roof = height ? p.pts.map((v) => project2(v, height)) : base;
        if (height) facades(p, base, roof, active);
        shape(roof, active ? "#80daff" : s.matches.has(p) ? "#ffd575" : "#e0e8e3", active ? "#168bff" : "#faf9e9", active ? 3 : 1);
        if (!p.restricted) hits.push([roof, p]);
      }
      for (let { gate, path } of accessNetwork(d).links) {
        let color = gate.closed ? "#f44" : gate.status === "surveyed" ? "#42ffcc" : "#ffbd56";
        if (!s.hidden.has(gate.kind === "drive" ? "road" : "paths")) {
          c.setLineDash(gate.status === "surveyed" ? [] : [5, 4]);
          shape(path.map((v) => project2(v)), null, color, 4, false);
          c.setLineDash([]);
        }
        if (!s.hidden.has("entrances")) {
          const r = Math.min(5, Math.max(2, z * 4));
          dot(project2(path.at(-1)), r + 1.3, "#0b1b2e");
          dot(project2(path.at(-1)), r, color);
        }
      }
      if (s.path?.length) {
        for (const alt of s.alternatives || []) {
          c.setLineDash([10, 6]);
          shape(alt.map((pt2) => project2(pt2)), null, s.v12?.vision === "orange" ? "#eb5d16" : "#ffb63c", 5, false);
          c.setLineDash([]);
        }
        let pts = s.path.map((q) => project2(q));
        shape(pts, null, "white", 9, false);
        shape(pts, null, s.colors16 === "mono" ? "#111111" : s.colors16 === "blue" ? "#005dbf" : s.colors16 === "purple" ? "#7529af" : s.v12?.vision === "purple" ? "#732ace" : s.v12?.vision === "orange" ? "#006dac" : "#0669ff", 6, false);
        if (s.drive) shape(s.drive.map((q) => project2(q)), null, { blue: "#be4700", purple: "#b78400", mono: "#333333" }[s.colors16] || "#923cff", 6, false);
        c.setLineDash([4, 18]);
        c.lineDashOffset = s.reduced ? 0 : -performance.now() / 45;
        shape(pts, null, "#9aeaff", 2, false);
        c.setLineDash([]);
        c.lineDashOffset = 0;
        if (s.completed) shape(s.completed.map((q) => project2(q)), null, "#637a8d", 6, false);
        dot(pts[0], 7, "white");
        dot(pts[0], 4, "#115ccc");
      }
      s.field?.draw(c, project2, z);
      if (s.dest && !s.hidden.has("entrances")) {
        let q = project2(approach(s.dest, all).point);
        dot(q, 8, "white");
        dot(q, 5, s.dest.gates?.[s.dest.gateIndex || 0]?.status === "surveyed" ? "#009270" : "#fa7731");
      }
      if (s.path?.length) {
        let [x, y] = project2(s.path[0]);
        labels.push([x - 8, y, 16, null]);
      }
      if (s.position) {
        let [px, py] = project2(s.position);
        labels.push([px - 15, py, 30, null]);
      }
      if (!s.hidden.has("labels")) {
        const bounds = canvas.getBoundingClientRect(), controls = rail?.getBoundingClientRect();
        const half = small() ? 15 : 12;
        c.font = "600 " + (s.large ? 16 : small() ? 13 : 12) + "px system-ui";
        c.textBaseline = "middle";
        for (let p of [...visible].filter((p2) => !p2.restricted && !["boundary", "road"].includes(p2.kind)).sort((a, b) => priority(b) - priority(a))) {
          let [x, y] = project2(center(p), elevation(p)), name = s.name(p), width = c.measureText(name).width + 18, left = x - width / 2;
          let lo = 5, hi = w - 8;
          if (controls?.width && y + half >= controls.top - bounds.top && y - half <= controls.bottom - bounds.top) {
            const before = controls.left - bounds.left - 5, after = controls.right - bounds.left + 5;
            if (before >= w - after) hi = Math.min(hi, before);
            else lo = Math.max(lo, after);
          }
          if (x >= 0 && x < w && (p === s.dest || p.kind === "gate") && width <= hi - lo) {
            left = Math.max(lo, Math.min(left, hi - width));
          }
          if (p.kind === "gate" && s.hidden.has("entrances") || left < lo || y < half + 1 || left + width > hi || y > h - half || labels.some(([a, b, l]) => Math.abs(b - y) < (small() ? 34 : 27) && a < left + width + 4 && a + l + 4 > left)) continue;
          labels.push([left, y, width, p]);
          c.fillStyle = s.dest === p ? "#0264dc" : s.matches.has(p) ? "#915100" : "#09202de8";
          const top = y - (small() ? 15 : 11), height = small() ? 30 : 23;
          c.beginPath();
          if (typeof c.roundRect === "function") c.roundRect(left, top, width, height, 8);
          else c.rect(left, top, width, height);
          c.fill();
          c.fillStyle = "white";
          c.fillText(name, left + 9, y + 1);
        }
      }
      if (s.position) {
        let q = project2(s.position), weak = s.accuracy > 25;
        dot(q, Math.max(15, s.accuracy * z), weak ? "#ffab3533" : "#2888fc33");
        dot(q, 8, "white");
        dot(q, 6, weak ? "#a55200" : "#116cef");
      }
      for (let i of d.closed) if (all[i]) shape(all[i].map((v) => project2(v)), null, "#f33c49", 6, false);
      for (let [pt2, color] of [[s.parkPin, "#ffbf2e"], [s.peer, "#c641fa"]]) if (pt2) {
        dot(project2(pt2), 9, "white");
        dot(project2(pt2), 6, color);
      }
      function priority(p) {
        return (p === s.dest ? 100 : s.matches.has(p) ? 50 : 0) + (p.appearance?.priority2D ?? 0);
      }
      document.querySelector("#north").style.transform = "rotate(" + angle + "rad)";
      let m2 = [1, 5, 10, 20, 50, 100, 200].filter((x) => x * z < 110).pop() || 1;
      document.querySelector("#scale").textContent = m2 + " m";
      document.querySelector("#scale").style.width = m2 * z + "px";
    }
    function fly(x, y, k) {
      let id = ++anim, t = performance.now(), a = cx, b = cy, l = scale;
      function frame2() {
        if (anim !== id) return;
        let f = s.reduced ? 1 : 1 - (1 - Math.min(1, (performance.now() - t) / 500)) ** 3;
        cx = a + (x - a) * f;
        cy = b + (y - b) * f;
        scale = l + (k - l) * f;
        draw();
        if (f < 1) requestAnimationFrame(frame2);
      }
      frame2();
    }
    function fit(pts, routeView = false) {
      framed = null;
      draw();
      angle = 0;
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), u = Math.min(...ys), v = Math.max(...ys);
      const box = { x: (a + b) / 2, y: (u + v) / 2, width: b - a, height: v - u };
      const auto = pts.length > 1 && (routeView || !!s.dest);
      const space = auto ? freeSpace() : { left: 0, right: w };
      if (auto) framed = { ...box, layout: [w, h, space.left, space.right].join() };
      fly(...camera(box, space));
    }
    let pointers = /* @__PURE__ */ new Map(), moved = false;
    canvas.onpointerdown = (e) => {
      anim++;
      if (e.isTrusted) canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      moved = pointers.size > 1;
    };
    canvas.onpointermove = (e) => {
      let a = pointers.get(e.pointerId);
      if (!a) return;
      let b = [e.clientX, e.clientY];
      if (!moved && dist(a, b) < 4) return;
      moved = true;
      if (pointers.size === 2) {
        let q = [...pointers.values()].find((x) => x !== a);
        scale = Math.min(48, Math.max(0.4, scale * dist(q, b) / (dist(q, a) || 1)));
      } else if (e.buttons === 2 || e.shiftKey) angle += (b[0] - a[0]) * 0.01;
      else move(b[0] - a[0], b[1] - a[1]);
      pointers.set(e.pointerId, b);
      draw();
    };
    canvas.oncontextmenu = (e) => e.preventDefault();
    canvas.onpointercancel = (e) => pointers.delete(e.pointerId);
    canvas.onpointerup = (e) => {
      pointers.delete(e.pointerId);
      if (moved || pointers.size) return;
      let rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
      if (s.dropPin) {
        const u = (x - ox) / z, v = (y - oy) / z / tilt;
        return s.dropPin([cx + u * Math.cos(angle) + v * Math.sin(angle), cy - u * Math.sin(angle) + v * Math.cos(angle)]);
      }
      let p = labels.find(([a, b, l]) => x >= a && x <= a + l && Math.abs(y - b) < (small() ? 18 : 13))?.[3] || [...hits].reverse().find(([pts]) => inside([x, y], pts))?.[1];
      if (p) select(p);
    };
    canvas.onwheel = (e) => {
      framed = null;
      e.preventDefault();
      anim++;
      let old = scale;
      scale = Math.max(0.4, Math.min(48, scale * Math.exp(-e.deltaY * 1e-3)));
      move((e.clientX - canvas.getBoundingClientRect().left - ox) * (old / scale - 1), (e.clientY - canvas.getBoundingClientRect().top - oy) * (old / scale - 1));
      draw();
    };
    canvas.onkeydown = (e) => {
      let v = { ArrowLeft: [45, 0], ArrowRight: [-45, 0], ArrowDown: [0, -45], ArrowUp: [0, 45] }[e.key];
      if (v) {
        e.preventDefault();
        move(...v);
        draw();
      }
    };
    const resize = new ResizeObserver(draw);
    resize.observe(canvas);
    if (rail) resize.observe(rail);
    addEventListener("resize", draw);
    function pose() {
      return { x: cx, y: cy, angle, ppm: z };
    }
    function restore(v) {
      framed = null;
      anim++;
      draw();
      cx = v.x;
      cy = v.y;
      angle = v.angle;
      scale *= v.ppm / z;
      draw();
    }
    draw();
    return { pose, restore, draw, fit, relief(on2) {
      tilt = on2 ? 0.72 : 1;
      canvas.dataset.projection = on2 ? "relief" : "plan";
      draw();
    }, home() {
      framed = null;
      angle = 0;
      fly(427, 250, 1);
    }, zoom(k) {
      framed = null;
      anim++;
      scale = Math.max(0.4, Math.min(48, scale * k));
      draw();
    }, rotate(a) {
      framed = null;
      angle = a === null ? 0 : angle + a;
      draw();
    }, heading(h2) {
      framed = null;
      angle = -h2 * Math.PI / 180;
      draw();
    } };
  }

  // explore-campus/app.mjs
  var import_QRCode = __toESM(require_QRCode(), 1);
  window.AtlasQR = import_QRCode.default;
  var pack = window.ATLAS;
  async function start() {
    extendLanguage();
    const $2 = (x) => document.querySelector(x), main = $2("main"), q = $2("#query"), data = pack?.data || await (await fetch("/api/data")).json();
    if (pack?.edition && !Object.keys(pack.photos).length) for (const p of data.places) p.photos = [];
    const places = data.places.filter((p) => !p.restricted && !["boundary", "road"].includes(p.kind)), net = edges(data.lines);
    const post = (kind, body, base = "") => fetch(base + "/api/" + kind, { method: "POST", redirect: "error", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const esc = (x) => String(x).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
    let parked = false, leg = null, kn = false, from = "gps", mode = "walk", strict = false, voice = false, heading = false, active = false, route, index = 0, watch, progress = 0, bad = 0, last = "", status = "Select a destination", category = "", statusReached = false, requested = false, tourFrame = 0;
    let hi = false, tools, priorFix, hapticKey = "";
    places.forEach((p) => Object.defineProperty(p, "hindi", { value: hindiPlaces[p.id] || p.name }));
    const t = (x) => hi ? Object.hasOwn(hindi, x) ? hindi[x] : x : kn ? (Object.hasOwn(dict, x) ? dict[x] : null) || String(x).replace(/^GPS ±(\d+) m$/, "ಜಿಪಿಎಸ್ ±$1 ಮೀ") : x, name = (p) => s.dual16 && p.kn ? p.name + " · " + p.kn : hi ? p.hindi || p.name : kn ? p.kn : p.name;
    const s = { kn, hidden: /* @__PURE__ */ new Set(), matches: /* @__PURE__ */ new Set(), reduced: matchMedia("(prefers-reduced-motion:reduce)").matches, name };
    for (let b of document.querySelectorAll("[data-move]")) b.setAttribute("aria-label", { w: "Forward", s: "Back", a: "Left", d: "Right" }[b.dataset.move]);
    const monitor = tripMonitor(s, data), field = fieldGuide(s, data);
    s.field = field;
    let returnPoint = null, custom = null, zoomTurn = "", recover = false;
    const handoff = parkingTracker();
    let pendingWalk = false;
    const strictReady = places.filter((p) => p.gates?.some((g) => !g.closed && g.status === "surveyed" && validSurvey(g))).length >= 2;
    const layers = ["building", "sports", "parking", "park", "road", "labels", "paths", "entrances", "wall", "green", "fountain"];
    const prefsKey = vaultPrefix() + "siet.v9.preferences";
    function remember() {
      try {
        localStorage.setItem(prefsKey, JSON.stringify({ hi, kn, large: !!s.large, contrast: document.body.classList.contains("contrast"), reduced: s.reduced, heading, voice, hidden: [...s.hidden] }));
      } catch {
      }
    }
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(prefsKey)) || {};
    } catch {
    }
    s.large = saved.large === true;
    document.body.classList.toggle("large", s.large);
    document.body.classList.toggle("contrast", saved.contrast === true);
    if (typeof saved.reduced === "boolean") s.reduced = saved.reduced;
    if (Array.isArray(saved.hidden)) s.hidden = new Set(saved.hidden.filter((k) => layers.includes(k)));
    heading = saved.heading === true;
    voice = saved.voice === true;
    const overview = createMap($2("#plan"), data, s, choose);
    let twin, view3 = false;
    const photoURL = (n) => {
      n = { 11: 6, 24: 18 }[n] || n;
      let file = "-" + String(n).padStart(2, "0") + ".jpg";
      const src = pack?.photos[file];
      return pack?.scene && src ? new URL(src, location.href).href : src || "/photos/" + file;
    };
    function switchWorld(on2) {
      s.reveal?.();
      if (unavailable) {
        relief(!!on2);
        return;
      }
      if (scenePending && !twin) sceneWanted = !!on2;
      if (on2 && pack?.scene && !twin && !scenePending) {
        loadScene(true);
        return;
      }
      let pose = view3 ? twin.pose() : overview.pose();
      closeTour();
      view3 = !!on2 && !!twin;
      $2("#viewport").hidden = !view3;
      $2("#plan").hidden = view3;
      document.body.classList.toggle("virtual", view3);
      $2("#view").textContent = view3 ? "3D" : "2D";
      const switchLabel = "Switch to " + (view3 ? "2D" : "3D");
      $2("#view").title = $2("#view").dataset.label = switchLabel;
      $2("#view").setAttribute("aria-label", switchLabel);
      if (view3) {
        twin.resize();
        twin.restore(pose);
        twin.sync();
      } else overview.restore(pose);
    }
    let scenePending = false, sceneWanted = true, unavailable = false, basic = false, suspended;
    const viewButton = $2("#view"), basicButton = $2("#basicView");
    function relief(on2) {
      basic = on2;
      overview.relief(on2);
      basicButton.textContent = on2 ? "3D" : "2D";
      basicButton.title = basicButton.dataset.label = on2 ? "Switch to 2D" : "Switch to simplified 3D";
      basicButton.setAttribute("aria-label", t(basicButton.title));
    }
    basicButton.onclick = () => relief(!basic);
    function fallback(error, lost2 = false) {
      const showModel = lost2 ? false : sceneWanted;
      scenePending = false;
      unavailable = true;
      console.warn("Detailed 3D unavailable", error);
      viewButton.removeAttribute("aria-busy");
      viewButton.hidden = true;
      basicButton.hidden = false;
      if (view3) closeTour();
      view3 = false;
      twin = null;
      document.body.classList.remove("virtual");
      $2("#viewport").hidden = true;
      $2("#plan").hidden = false;
      relief(showModel);
      if (s.path) fitRoute();
      else if (s.dest) overview.fit(s.dest.pts);
      const message = lost2 ? ["3D paused. Showing the map in 2D.", "3D ನಿಂತಿದೆ. 2D ನಕ್ಷೆ ತೋರಿಸಲಾಗುತ್ತಿದೆ.", "3D रुका है। 2D नक्शा दिख रहा है।"] : ["Showing simplified 3D. Directions are still available.", "ಸರಳ 3D ನಕ್ಷೆ. ಮಾರ್ಗದರ್ಶನ ಲಭ್ಯವಿದೆ.", "सरल 3D नक्शा। दिशा निर्देश उपलब्ध हैं।"];
      if (!document.body.classList.contains("atHome")) queueMicrotask(() => s.modelNote?.(message[hi ? 2 : kn ? 1 : 0]));
    }
    const world = $2("#world");
    world.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (!twin) return;
      suspended = twin;
      fallback("Graphics context lost", true);
    });
    world.addEventListener("webglcontextrestored", () => {
      if (!suspended) return;
      twin = suspended;
      suspended = null;
      unavailable = false;
      if (basic) relief(false);
      basicButton.hidden = true;
      viewButton.hidden = false;
      viewButton.textContent = "2D";
      viewButton.title = viewButton.dataset.label = "Switch to 3D";
      viewButton.setAttribute("aria-label", t(viewButton.title));
    });
    new ResizeObserver(() => {
      if (view3) twin?.resize();
    }).observe($2("#viewport"));
    function loadScene(explicit = false) {
      if (twin || unavailable) return;
      if (scenePending) {
        if (explicit) sceneWanted = true;
        return;
      }
      if (s.lite17) {
        $2("#flatOnly").hidden = false;
        viewButton.hidden = true;
        viewButton.textContent = "2D";
        return;
      }
      viewButton.textContent = "2D";
      viewButton.setAttribute("aria-label", viewButton.title = viewButton.dataset.label = "Switch to 3D");
      if (pack?.scene && !explicit && (matchMedia("(max-width: 760px)").matches || navigator.connection?.saveData)) return;
      viewButton.setAttribute("aria-busy", "true");
      viewButton.textContent = "…";
      scenePending = true;
      sceneWanted = true;
      function mount() {
        scenePending = false;
        viewButton.removeAttribute("aria-busy");
        viewButton.textContent = "2D";
        if (!sceneWanted || document.body.classList.contains("atHome")) return;
        try {
          if (!window.startCampus) window.loadAtlasScene?.();
          $2("#viewport").hidden = false;
          twin = window.startCampus(data, s, choose, photoURL, { center, edges, inside, dist, accessNetwork, snap, clearLine, canWalk }, fallback);
          view3 = true;
          $2("#plan").hidden = true;
          document.body.classList.add("virtual");
          viewButton.textContent = "3D";
          viewButton.setAttribute("aria-label", viewButton.title = viewButton.dataset.label = "Switch to 2D");
          if (s.path) fitRoute();
          else if (s.dest) twin.fit(s.dest.pts);
        } catch (e) {
          fallback(e);
        }
      }
      if (pack && !pack.scene || window.startCampus) {
        mount();
        return;
      }
      const tag = document.createElement("script");
      tag.src = pack?.scene || "/scene.js";
      function finish() {
        clearTimeout(timer);
        tag.onload = tag.onerror = null;
        tag.remove();
      }
      function retry() {
        finish();
        scenePending = false;
        viewButton.removeAttribute("aria-busy");
        viewButton.title = viewButton.dataset.label = "3D unavailable · tap to retry";
        viewButton.setAttribute("aria-label", t(viewButton.title));
        viewButton.textContent = "2D";
        if (sceneWanted) s.modelNote?.(hi ? "3D लोड नहीं हुआ। फिर से प्रयास करने के लिए दृश्य दबाएँ।" : kn ? "3D ಲೋಡ್ ಆಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲು ವೀಕ್ಷಣೆ ಒತ್ತಿ." : "3D didn’t load. Tap View to retry.");
        overview.draw();
      }
      const timer = setTimeout(retry, 3e4);
      tag.onload = () => {
        finish();
        mount();
      };
      tag.onerror = retry;
      document.head.append(tag);
    }
    const current = () => view3 ? twin : overview;
    const map = {
      draw() {
        if (view3) twin.sync();
        else overview.draw();
      },
      fit(pts) {
        current().fit(pts);
      },
      home() {
        closeTour();
        current().home();
      },
      rotate(n) {
        current().rotate(n);
      },
      zoom(n) {
        current().zoom(n);
      },
      heading(n) {
        current().heading(n);
      }
    };
    function options(pairs, value) {
      return pairs.map(([k, l]) => '<option value="' + esc(k) + '" ' + (value == k ? "selected" : "") + ">" + esc(l) + "</option>").join("");
    }
    function closeTour() {
      clearTimeout(tourFrame);
      if ($2("#walk")?.open) $2("#walk").close();
      if (!$2("#tour")) return;
      $2("#tour").remove();
      $2("#turn").hidden = true;
      if (s.path && $2("#steps")) steps(progress, false, true);
    }
    function tour() {
      if (!twin) return openWalk(data, s.path, kn, (done) => steps(done, true), () => {
        if (s.path && $2("#steps")) {
          $2("#turn").hidden = true;
          steps(progress, false, true);
        }
      });
      if (!view3) switchWorld(true);
      closeTour();
      let el = document.createElement("div");
      el.id = "tour";
      el.innerHTML = "<button>" + t("Play") + '</button><input type="range" min="0" step=".1" value="0" aria-label="' + t("Distance along route") + '"><output></output><button aria-label="' + t("Close") + '">×</button>';
      $2("#viewport").append(el);
      let slider = el.querySelector("input"), play = el.querySelector("button"), n = length(s.path), before, playing = false;
      slider.max = Math.ceil(n * 10) / 10;
      let lastMeter = -1;
      function update() {
        let m2 = Math.min(n, +slider.value), u = Math.min(m2, Math.max(0, n - 1.8));
        if (lastMeter !== Math.floor(m2 * 2) || m2 === n || !playing) {
          steps(m2, true);
          lastMeter = Math.floor(m2 * 2);
        }
        twin.follow(along(s.path, u), along(s.path, Math.min(n, u + 3)));
        el.querySelector("output").textContent = Math.round(m2) + " / " + Math.round(n) + " m";
      }
      function frame2() {
        if (!playing || !el.isConnected) return;
        if (document.hidden) return pause();
        const now = performance.now();
        const next = +slider.value + Math.min(250, now - before) * 9e-3 * (s.speed16 || 1);
        slider.value = next >= n - 0.1 ? slider.max : next;
        before = now;
        update();
        if (+slider.value >= n) pause();
        else tourFrame = setTimeout(frame2, s.eco ? 95 : 33);
      }
      function pause() {
        clearTimeout(tourFrame);
        playing = false;
        play.textContent = t("Play");
      }
      play.onclick = () => {
        if (playing) return pause();
        if (+slider.value >= n - 0.1) slider.value = 0;
        playing = true;
        play.textContent = t("Pause");
        before = performance.now();
        tourFrame = setTimeout(frame2, s.eco ? 95 : 33);
      };
      slider.oninput = () => {
        pause();
        update();
      };
      el.lastChild.onclick = () => {
        closeTour();
        fitRoute();
      };
      update();
    }
    $2("#foot").addEventListener("click", closeTour);
    function btn(id, fn) {
      $2("#" + id).onclick = fn;
    }
    function setStatus(x) {
      status = x;
      const preview = exitStart && s.dest && from === "gps" && !s.loc && problem !== "last";
      if (preview) {
        const info = s.position ? (kn ? "ಜಿಪಿಎಸ್" : "GPS") + " ±" + measure(Math.ceil(s.accuracy)) : kn ? "ಜಿಪಿಎಸ್ ನಿರೀಕ್ಷೆ" : "Waiting for GPS";
        const caption = exitStart.id === s.dest.id ? kn ? "ಅದೇ ಕಟ್ಟಡ" : hi ? "यही भवन" : "Same building" : kn ? "ಹೊರಗಿನ ಮಾರ್ಗ ನೋಟ" : hi ? "बाहरी मार्ग" : "Outdoor preview";
        $2("#status").textContent = info + " · " + caption;
        return;
      }
      $2("#status").textContent = t(x);
    }
    function stop() {
      if (active) tools?.next.finish();
      monitor.reset();
      s.paused = false;
      recover = false;
      zoomTurn = "";
      s.guiding = false;
      handoff.reset();
      pendingWalk = false;
      closeTour();
      s.completed = null;
      active = false;
      progress = bad = 0;
      last = "";
      $2("#turn").hidden = true;
      hapticKey = "";
      window.speechSynthesis?.cancel();
    }
    function expandTrip(expanded) {
      $2("#tripContent").hidden = !expanded;
      $2("#sheetToggle").setAttribute("aria-expanded", String(expanded));
      $2("#sheetToggle").textContent = t(expanded ? "Minimise" : "Route details");
      document.body.classList.toggle("compactTrip", !expanded);
      $2("#tripContent").scrollTop = 0;
    }
    function syncBar() {
      let links = data.roadStarts.map((o, i) => ["link" + i, name(o)]);
      let order = places.slice().sort((a, b) => Number(b.kind === "gate") - Number(a.kind === "gate") || name(a).localeCompare(name(b)));
      if (custom) order.push(custom);
      const placeOpts = order.map((x) => [x.id, name(x)]);
      const set = (id, items, value) => {
        const e = $2("#" + id), key2 = JSON.stringify(items);
        if (e.dataset.items !== key2) {
          e.innerHTML = options(items, value);
          e.dataset.items = key2;
        }
        e.value = String(value);
      };
      set("from", [["gps", t("Live position")], ...placeOpts, ...links], from);
      set("to", [["", t("Select a destination")], ...placeOpts], s.dest?.id ?? "");
      set("mode", [["walk", t("Walk")], ["chair", t("Wheelchair · unverified")], ["cycle", t("Bicycle")], ["bike", t("Bike")], ["car", t("Car")]], mode);
      document.body.classList.toggle("routing", !!s.dest);
      $2("#sheetToggle").hidden = $2("#endRoute").hidden = !s.dest;
    }
    $2("#to").onchange = (e) => e.target.value === "" ? clearRoute() : choose(place(e.target.value));
    $2("#from").onchange = (e) => {
      requested = false;
      parked = false;
      from = e.target.value;
      index = 0;
      if (from === "gps" && watch == null) track();
      if (from !== "gps") {
        stopTracking();
        setStatus(s.dest ? "Manual preview" : "Select a destination");
      }
      if (s.dest) {
        plan();
        if (s.path) fitRoute();
      } else {
        syncBar();
        map.draw();
      }
    };
    $2("#mode").onchange = (e) => {
      parked = false;
      mode = e.target.value;
      index = 0;
      if (s.dest) {
        plan();
        if (s.path) fitRoute();
      }
    };
    function list() {
      s.dropPin = null;
      s.alternatives = [];
      if (statusReached || status === "GPS required for live progress") {
        statusReached = false;
        setStatus(from !== "gps" ? "Manual preview" : s.loc ? "GPS" : "Select a destination");
      }
      requested = false;
      stop();
      s.dest = s.path = null;
      s.drive = null;
      route = null;
      if (!s.position) setExit(null);
      if (problem) {
        showHelp(problem);
        setStatus(status);
      }
      expandTrip(true);
      syncBar();
      main.innerHTML = report();
      refreshPlaces();
      map.draw();
    }
    function refreshPlaces() {
      const library = /library|ಗ್ರಂಥಾಲಯ|पुस्तकालय/i.test(q.value);
      const hits = [.../* @__PURE__ */ new Set([...tools?.suite.lookup(q.value) || [], ...search(places, q.value)])];
      const found = (hits.length ? hits : closeNames(places, q.value)).filter((x) => !category || x.kind === category);
      const matches = new Set(q.value.trim() || category ? found : []);
      const changed = matches.size !== s.matches.size || found.some((p) => matches.has(p) && !s.matches.has(p));
      s.matches = matches;
      if (changed) map.draw();
      $2("#hits").innerHTML = '<select id="category" aria-label="' + t("Category") + '">' + options(["", "gate", "building", "sports", "park", "parking", "fountain"].map((k) => [k, t(k || "All places")]), category) + '</select><h3 role="status">' + t("Places") + " · " + found.length + '</h3><p class="warn">' + t("Route includes estimates. Confirm access on site.") + "</p>" + found.map((p) => '<button class="item" data-id="' + p.id + '">' + esc(name(p)) + (library && p.id === 8 ? "<small>" + t("Central library · Engineering entrance only") + "</small>" : "") + "<small>" + esc(t(p.kind)) + "</small></button>").join("") + (found.length ? "" : t("No results"));
      if (library && found.some((p) => p.id === 8)) $2("#hits").insertAdjacentHTML("beforeend", '<p class="libraryNote">' + t("The library room and floor are unverified.") + ' <a target="_blank" rel="noopener noreferrer" href="https://shrideviengineering.org/our-library/">' + t("Library website") + " ↗</a></p>");
      $2("#category").onchange = (e) => {
        category = e.target.value;
        refreshPlaces();
        $2("#category").focus({ preventScroll: true });
      };
      $2("#hits").querySelectorAll("[data-id]").forEach((b) => b.onclick = () => choose(places.find((p) => p.id == b.dataset.id)));
      $2("#hits").scrollTop = 0;
    }
    const drafts = /* @__PURE__ */ new Map();
    let reportBase = "";
    function reportOrigin(value) {
      try {
        const url = new URL(value);
        if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return "";
        if (url.protocol === "https:" || url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)) return url.origin;
      } catch {
      }
      return "";
    }
    main.addEventListener("input", (e) => {
      if (e.target.matches("#issue textarea")) drafts.set(s.dest?.id, e.target.value);
      if (e.target.id === "endpoint") {
        reportBase = e.target.value.trim();
        $2("#report").hidden = !reportOrigin(reportBase);
        $2("#issue output").textContent = reportBase && !reportOrigin(reportBase) ? t("Use a valid HTTPS server address.") : "";
      }
    });
    function report() {
      const note = pack ? "<p>" + t("No server configured. Save the report on this device or enter a server address.") + "</p>" : "";
      const controls = pack ? '<button id="saveReport">' + t("Save report") + "</button><label>" + t("Report server") + '<input id="endpoint" type="url" placeholder="https://" value="' + esc(reportBase) + '"></label>' : "";
      return '<details id="issue"><summary>' + t("Report an issue") + "</summary>" + note + '<textarea maxlength="800" aria-label="' + t("Issue") + '">' + esc(drafts.get(s.dest?.id) || "") + "</textarea>" + controls + '<button id="report"' + (pack && !reportOrigin(reportBase) ? " hidden" : "") + ">" + t("Send") + '</button><output role="status"></output></details>';
    }
    main.addEventListener("click", async (e) => {
      if (!["report", "saveReport"].includes(e.target.id)) return;
      let text = $2("#issue textarea").value.trim(), result = $2("#issue output");
      if (!text) {
        result.textContent = t("Please enter a message");
        return;
      }
      if (e.target.id === "saveReport") {
        const note = JSON.stringify({ place: s.dest ? name(s.dest) : null, id: s.dest?.id, text }, null, 2);
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([note], { type: "application/json" }));
        a.download = "SIET-report.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
        result.textContent = t("Saved locally. Not sent.");
        return;
      }
      let b = e.target, placeId = s.dest?.id;
      b.disabled = true;
      try {
        let base = pack ? reportOrigin(reportBase) : "";
        if (pack && !base) throw Error();
        let r = await post("report", { text, id: s.dest?.id }, base);
        const receipt = await r.json();
        if (!r.ok || !receipt.id) throw Error();
        tools.receipt(receipt);
        result.textContent = t("Sent for review");
        if (drafts.get(placeId)?.trim() === text) {
          drafts.delete(placeId);
          b.parentElement.querySelector("textarea").value = "";
        }
      } catch {
        result.textContent = t("Could not send · retry");
      } finally {
        b.disabled = false;
      }
    });
    function photo(n) {
      if (!Number.isInteger(n) || n < 1 || n > 25) return "";
      return '<button data-photo="' + n + '"><img loading="lazy" alt="' + t("Photo") + " " + n + '" src="' + photoURL(n) + '"></button>';
    }
    document.addEventListener("error", (e) => {
      if (e.target.tagName === "IMG") {
        e.target.alt = t("Photo unavailable");
        e.target.removeAttribute("src");
      }
    }, true);
    document.addEventListener("click", (e) => {
      let item = e.target.closest("[data-photo]");
      if (!item) return;
      let n = Number(item.dataset.photo);
      $2("#viewer img").src = photoURL(n);
      $2("#viewer p").textContent = t("Photo") + " " + n;
      $2("#viewer").showModal();
    });
    let loadingMap, streetInstance, contextSession = 0;
    function contextButton(loc) {
      if (pack) return '<a target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/?mlat=' + loc[0] + "&amp;mlon=" + loc[1] + "#map=18/" + loc.join("/") + '">' + t("Street map") + " ↗</a>";
      return '<button id="streets">' + t("Street map") + " ↗</button>";
    }
    function loadStreets() {
      if (!loadingMap) loadingMap = new Promise((ok, fail) => {
        if (!$2("#streetCSS")) {
          const css = document.createElement("link");
          css.id = "streetCSS";
          css.rel = "stylesheet";
          css.href = "/streets.css";
          document.head.append(css);
        }
        const tag = document.createElement("script");
        tag.src = "/streets.js";
        tag.onload = ok;
        tag.onerror = () => {
          loadingMap = null;
          tag.remove();
          fail(Error());
        };
        document.head.append(tag);
      });
      return loadingMap;
    }
    const modal = $2("#contextMap");
    modal.onclose = () => {
      contextSession++;
      streetInstance?.remove();
      streetInstance = null;
    };
    main.addEventListener("click", async (e) => {
      if (e.target.id !== "streets") return;
      let session = ++contextSession, out = modal.querySelector("p");
      let dest = gps(route.b.point).reverse();
      modal.querySelector("h3").textContent = name(s.dest);
      out.textContent = "…";
      modal.showModal();
      try {
        if (navigator.onLine === false || !twin) throw Error();
        await loadStreets();
        if (session !== contextSession || !modal.open) return;
        const line = data.places.find((p) => p.kind === "boundary").pts.map((q2) => gps(q2).reverse());
        line.push(line[0]);
        const map2 = streetInstance = new window.maplibregl.Map({
          container: "streetMap",
          center: dest,
          zoom: 16,
          minZoom: 13,
          maxZoom: 19,
          attributionControl: false,
          style: {
            version: 8,
            sources: {
              osm: { type: "raster", tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"], tileSize: 256, maxzoom: 19 },
              campus: { type: "geojson", data: { type: "LineString", coordinates: line } },
              dest: { type: "geojson", data: { type: "Point", coordinates: dest } }
            },
            layers: [
              { id: "streets", source: "osm", type: "raster" },
              { id: "edge", source: "campus", type: "line", paint: { "line-color": "#08634f", "line-width": 3 } },
              { id: "pin", source: "dest", type: "circle", paint: { "circle-color": "#075fe5", "circle-stroke-color": "#fff", "circle-stroke-width": 3, "circle-radius": 7 } }
            ]
          }
        });
        map2.addControl(new window.maplibregl.NavigationControl({ showCompass: false }));
        map2.on("error", () => {
          if (session === contextSession) out.textContent = t("Street map unavailable");
        });
        map2.on("load", () => {
          if (session === contextSession && out.textContent === "…") out.textContent = t("Route includes estimates. Confirm access on site.");
        });
      } catch {
        if (session === contextSession) out.textContent = t("Street map unavailable");
      }
    });
    const buildings = places.filter((p) => p.kind === "building" && p.gates?.length);
    let exitStart = null, chosenExit = false;
    function exitChoices() {
      const travel = mode === "chair" ? "chair" : "walk";
      return buildings.flatMap((place2) => place2.gates.flatMap((gate, i) => gate.closed || !gate.modes.includes(travel) || strict && gate.status !== "surveyed" ? [] : [{ ...place2, gateIndex: i, choice: place2.id + "-" + i }]));
    }
    function matchExit() {
      if (from !== "gps" || s.loc || active || statusReached) return null;
      const all = exitChoices();
      if (chosenExit && exitStart) {
        const keep = all.find((x) => x.choice === exitStart.choice);
        if (keep) return keep;
      }
      if (!s.position || Date.now() - lastFix > 25e3 && !exitStart) return null;
      const building = buildings.find((b) => inside(s.position, b.pts));
      if (!building) return null;
      const options2 = all.filter((x) => x.id === building.id);
      return options2.find((x) => x.choice === exitStart?.choice) || options2.sort((a, b) => dist(s.position, a.gates[a.gateIndex].path.at(-1)) - dist(s.position, b.gates[b.gateIndex].path.at(-1)))[0] || null;
    }
    function setExit(next, chosen = false) {
      if (exitStart?.choice !== next?.choice) index = 0;
      exitStart = next;
      chosenExit = chosen && !!next;
      if (next) requested = false;
    }
    function exitLabel(place2) {
      return name(place2) + " · " + t(place2.gates[place2.gateIndex].label);
    }
    function exitPanel() {
      if (from !== "gps" || s.loc || !s.position && !exitStart || active || statusReached) return "";
      const all = exitChoices().sort((a, b) => name(a).localeCompare(name(b)));
      const msg = (en, ka) => kn ? ka : hi ? hindi[en] || en : en;
      if (!all.length) return '<p class="warn">' + msg("No eligible exit with the current travel and access settings.", "ಈ ಆಯ್ಕೆಗಳಿಗೆ ಸೂಕ್ತ ನಿರ್ಗಮನವಿಲ್ಲ.") + "</p>";
      const items = all.map((x) => [x.choice, exitLabel(x)]);
      let header = msg("Preview from an exit", "ನಿರ್ಗಮನದಿಂದ ಮಾರ್ಗ ನೋಟ");
      if (!exitStart) items.unshift(["", msg("Choose your building and exit", "ಕಟ್ಟಡ ಮತ್ತು ನಿರ್ಗಮನ ಆರಿಸಿ")]);
      let note = !exitStart ? "" : exitStart.id === s.dest.id ? msg("This is the selected building. Indoor directions are unavailable.", "ಇದೇ ಗಮ್ಯಸ್ಥಾನ. ಕಟ್ಟಡದ ಒಳಗಿನ ಮಾರ್ಗ ಲಭ್ಯವಿಲ್ಲ.") : !s.path ? msg("No connected route from this exit. Try another exit.", "ಈ ನಿರ್ಗಮನದಿಂದ ಮಾರ್ಗವಿಲ್ಲ. ಇನ್ನೊಂದು ನಿರ್ಗಮನ ಆರಿಸಿ.") : msg("Check the estimated exit. Distance starts there. Live directions are available once GPS finds a mapped path.", "ಅಂದಾಜು ನಿರ್ಗಮನ ಪರಿಶೀಲಿಸಿ. ದೂರ ಅಲ್ಲಿಂದ ಆರಂಭ. ಜಿಪಿಎಸ್ ದಾರಿ ತಲುಪಿದಾಗ ನೇರ ಮಾರ್ಗದರ್ಶನ ಲಭ್ಯ.");
      const summary = s.path ? "<strong>" + measure(length(s.path)) + " · " + duration(minutes(s.path, index)) + "</strong>" : "";
      return '<section id="exitBox"><label>' + header + " " + summary + '<select id="exitChoice">' + options(items, exitStart?.choice || "") + "</select></label>" + (note ? "<p>" + note + "</p>" : "") + "</section>";
    }
    function choose(p) {
      s.reveal?.();
      if (document.body.classList.contains("needsUpdate")) return;
      if (!p || p.restricted || ["road", "boundary"].includes(p.kind)) return;
      if (tools?.door() && tools.door().id !== p.id) tools.clearDoor();
      if (p.id > 0) {
        tools?.suite.searched(q.value);
        tools?.recent(p);
      }
      expandTrip(true);
      category = "";
      s.dropPin = null;
      parked = false;
      requested = false;
      stop();
      s.matches.clear();
      s.dest = p;
      q.value = "";
      q.blur();
      index = 0;
      plan();
      map.fit([...p.pts, route.b.point]);
      $2("#tripContent").scrollTop = 0;
      if (from !== "gps") {
        setStatus("Manual preview");
        if (s.path) fitRoute();
      } else if ((s.loc || exitStart) && s.path) fitRoute();
      if (from === "gps" && watch == null && (status === "Select a destination" || p.id === -1)) track();
    }
    function place(id) {
      return id == -1 ? custom : places.find((p) => p.id == id);
    }
    function setPin(pt2, asStart = false) {
      const hit = snap(pt2, available(data, "walk", strict));
      if (!hit.point || hit.d > 20 || !clearLine(pt2, hit.point, data)) {
        setStatus("Pick a point near an open path");
        return;
      }
      if (from === "-1") from = "gps";
      custom = Object.assign([...hit.point], { id: -1, name: "Map pin", kn: "ನಕ್ಷೆ ಗುರುತು", hindi: "मानचित्र पिन", point: hit.point, kind: "pin", pts: [hit.point], photos: [], description: "Snapped to a mapped walking path." });
      mode = "walk";
      if (asStart === true) {
        const dest = s.dest;
        stop();
        stopTracking();
        from = "-1";
        s.reveal();
        if (dest && dest.id !== -1) choose(dest);
        else {
          list();
          setStatus("Select a destination");
          s.browse?.();
        }
        return true;
      }
      choose(custom);
    }
    function openRoute(a, b, m2 = "walk") {
      if (!a || !b) return;
      stopTracking();
      from = String(a.id);
      mode = m2;
      choose(b);
      fitRoute();
    }
    function origin() {
      return from === "gps" ? s.loc || exitStart : from.startsWith("link") ? data.roadStarts[+from.slice(4)].point : place(from);
    }
    function arrival() {
      return route.b.gate?.status === "surveyed" ? "Near entrance" : "Near estimated entrance";
    }
    function plan() {
      s.remember17?.(from, s.dest, mode);
      statusReached = false;
      stop();
      setExit(matchExit(), chosenExit);
      if (problem) {
        showHelp(problem);
        setStatus(status);
      }
      let start2 = origin();
      if (exitStart?.id === s.dest.id) start2 = null;
      route = start2 ? journey(data, start2, s.dest, strict, mode, parked) : { b: approach(s.dest, net), paths: [] };
      if (s.preference17 && from !== "gps" && mode === "walk" && route.paths.length) {
        const fn = s.preference17;
        s.preference17 = null;
        const suggested = fn(start2, s.dest, strict);
        if (suggested?.length) route.paths = [suggested, ...route.paths.filter((p) => JSON.stringify(p) !== JSON.stringify(suggested))].slice(0, 2);
      }
      if (index >= route.paths.length) index = 0;
      leg = route.legs?.[index] || null;
      s.drive = leg?.drive || null;
      s.offset = Math.max(0, (leg?.first.length || 0) - 1);
      s.path = route.paths[index] || null;
      s.alternatives = route.paths.filter((_, i) => i !== index);
      render();
      map.draw();
    }
    const measure = (n) => Math.round(n) + (kn ? " ಮೀ" : hi ? " मी" : " m");
    const duration = (n) => Math.ceil(n) + (kn ? " ನಿಮಿ" : hi ? " मिनट" : " min");
    function render() {
      let p = s.dest, { a, b } = route, g = b.gate;
      syncBar();
      let select = (id, label, pairs, value) => "<label>" + t(label) + '<select id="' + id + '">' + options(pairs, value) + "</select></label>";
      let unit = mode === "cycle" ? "Bicycle" : mode === "car" ? "Car" : "Bike";
      let vehicle = leg ? '<p class="warn">' + t("Estimated vehicle access · confirm permission and signs") + "</p>" + (leg.first.length ? t("Walk to road") + " · " + measure(length(leg.first)) + "<br>" : "") + "<b>" + t(unit) + " · " + measure(length(leg.drive)) + "</b>" + (leg.walk.length ? "<br>" + t("Park and walk") + " · " + measure(length(leg.walk)) : "") : "";
      let loc = gps(b.point), hint = p.kind === "gate" ? "KML gate" : g?.status === "surveyed" ? "Surveyed entrance" : g?.sourceId != null ? "Mapped approach" : "Estimated approach";
      let description = p.kind === "gate" ? t("Gate footprint supplied in KML. Arch details inferred from photos.") : kn ? g?.sourceId ? "KML " + g.sourceId + " · " + t("Mapped approach") : g?.status === "surveyed" ? g.source : t("Building position from KML. Access is inferred.") : g?.source || "";
      let gate = g ? select("gate", "Entrance", p.gates.map((x, i) => [i, t(x.label) + " · " + t(x.kind) + (x.closed ? " ×" : "")]), p.gateIndex || 0) : "";
      let manual = from !== "gps", waiting = !manual && !s.loc && !active && !statusReached;
      let button = active && s.path && length(s.path) <= 1 ? '<button id="go">' + t("Stop") + '</button><div id="steps"></div>' : exitStart ? s.path ? '<button id="preview">' + t("Ground preview") + '</button><div id="steps"></div>' : "" : waiting ? '<button id="locate" class="primary">' + t("Locate me") + "</button>" : !s.path ? "<p>" + t(statusReached ? status : strict ? "No surveyed route for this trip" : "No connected route") + "</p>" : length(s.path) < 1 ? "<p>" + t("Near estimated entrance") + "</p>" : '<button class="primary" id="go">' + t(active ? "Stop" : manual ? "Manual preview" : "Start") + '</button><button id="preview">' + t("Ground preview") + '</button><div id="steps"></div>';
      const live = active && from === "gps";
      const phase = mode === "chair" ? "Wheelchair · unverified" : parked ? "Walking from parking" : leg?.walk.length ? "Driving to parking" : leg ? "Driving" : "Walk";
      const actions = live ? '<section id="liveActions"><b>' + t(phase) + "</b><div>" + (leg?.walk.length ? '<button id="parked">' + t("I’ve parked") + "</button>" : "") + '<button id="arrived">' + t("I’ve arrived") + "</button></div></section>" : "";
      main.innerHTML = actions + exitPanel() + "<h2>" + esc(name(p)) + "</h2><small>" + esc(t(p.kind)) + (p.floors ? " · " + esc(p.floors) + " " + t("floors") + " · " + esc(p.height) + (kn ? " ಮೀ" : hi ? " मी" : " m") : "") + "</small>" + gate + '<div class="warn">' + t(hint) + " · " + loc.map((x) => x.toFixed(6)).join(", ") + "<br>" + t("Route includes estimates. Confirm access on site.") + (mode === "chair" ? "<br>" + t("Unverified wheelchair route. Ramps, steps, slopes and kerbs have not been surveyed.") : "") + "</div>" + vehicle + (a?.d > 1 ? "<small>" + t("Unmapped gap") + " ≈ " + measure(a.d) + "</small>" : "") + route.paths.map((path, i) => '<button class="item ' + (i === index ? "selected" : "") + '" data-path="' + i + '">' + t(i ? "Alternative" : "Shortest") + (route.paths.length > 1 && i === route.paths.reduce((best, x, j) => minutes(x, j) < minutes(route.paths[best], best) ? j : best, 0) ? kn ? " · ವೇಗ" : hi ? " · सबसे तेज़" : " · Fastest" : "") + " <b>" + measure(length(path)) + " · " + duration(minutes(path, i)) + "</b></button>").join("") + button + '<button id="use">' + t("Use as start") + '</button><button id="morePlace">' + t("Tools") + " ↗</button>" + report() + "<details><summary>" + t("Details") + "</summary><p>" + esc(description) + " " + esc(kn ? "" : p.description) + '</p><a target="_blank" rel="noreferrer" href="https://www.google.com/maps/@?api=1&amp;map_action=map&amp;center=' + loc.join(",") + '&amp;zoom=20&amp;basemap=satellite">' + t("Review satellite view") + " ↗</a><br>" + contextButton(loc) + '</details><div class="gallery">' + p.photos.map(photo).join("") + "</div>";
      const controls = document.createElement("section");
      controls.className = "journeyControls";
      const ctl = (id, label, fn) => {
        let b2 = document.createElement("button");
        b2.id = id;
        b2.textContent = t(label);
        b2.onclick = fn;
        controls.append(b2);
      };
      const named = place(from);
      if (tools?.door()?.id === p.id && tools.door().gate === (p.gateIndex || 0)) {
        ctl("indoorStep", "At door · open indoor route", () => {
          tools.open("floors");
        });
      }
      if (p.id > 0 && s.path) ctl("compareBtn", "Compare routes", () => tools.open("compare"));
      if (named && named !== p) ctl("reverse", "Reverse route", () => openRoute(p, named, mode));
      if (returnPoint) ctl("returnStart", "Return to start", () => {
        if (from !== "gps") {
          stopTracking();
          from = "gps";
        }
        setPin(returnPoint);
      });
      if (p.id > 0 && from !== "-1") ctl("sendRoute", "Share route", () => tools.open("shareRoute"));
      if (route.paths.length > 1) {
        const mark = document.createElement("small");
        mark.textContent = t("Amber shows the other route");
        controls.append(mark);
      }
      $2("#use").before(controls);
      const summary = document.createElement("section");
      summary.className = "routeSummary";
      const heading2 = document.createElement("div");
      heading2.append(main.querySelector("h2"), main.querySelector("small"));
      if (s.path) heading2.querySelector("small").textContent = measure(length(s.path)) + " · " + duration(minutes(s.path, index)) + " · " + heading2.querySelector("small").textContent;
      summary.append(heading2);
      for (const button2 of main.querySelectorAll("#locate,#go,#preview")) summary.append(button2);
      main.prepend(summary);
      if (active && s.path) {
        let panel = document.createElement("section");
        panel.className = "tracking";
        panel.innerHTML = '<b id="completion"></b> · ' + t(live ? "Remaining" : "Manual preview") + ' <output id="countdown"></output><progress aria-label="' + t("Distance remaining") + '" id="remain"></progress>';
        const parent = $2("#liveActions") || summary;
        parent.after(panel);
        if (live) {
          const pause = document.createElement("button");
          pause.id = "pauseNav";
          pause.textContent = t(s.paused ? "Resume" : "Pause");
          pause.onclick = () => {
            s.paused = !s.paused;
            window.speechSynthesis?.cancel();
            monitor.lock(!s.paused && s.stayAwake);
            if (s.paused) {
              monitor.hold();
              $2("#turn").hidden = true;
              render();
              setStatus("Paused");
            } else {
              recover = true;
              render();
              setStatus("GPS pending");
              if (watch == null) track();
            }
          };
          panel.append(pause);
        }
        const say = document.createElement("button");
        say.disabled = s.paused || recover || pendingWalk;
        say.id = "repeatTurn";
        say.textContent = t("Repeat turn");
        say.onclick = () => {
          if (!s.paused && $2("#turn").textContent) speak($2("#turn").textContent);
        };
        panel.append(say);
      }
      btn("morePlace", () => tools.open(p.id < 0 ? "near" : "place"));
      if ($2("#parked")) btn("parked", () => switchToWalk(true));
      if ($2("#arrived")) btn("arrived", () => {
        if (confirm(t("End guidance and mark this trip as arrived?"))) finishTrip(true);
      });
      if ($2("#exitChoice")) $2("#exitChoice").onchange = (e) => {
        const choice = exitChoices().find((x) => x.choice === e.target.value);
        if (!choice) return;
        setExit(choice, true);
        index = 0;
        plan();
        if (s.path) fitRoute();
      };
      if (g) $2("#gate").onchange = (e) => {
        p.gateIndex = +e.target.value;
        index = 0;
        plan();
        if (exitStart && s.path) fitRoute();
        else map.fit([...p.pts, route.b.point]);
      };
      btn("use", () => {
        stopTracking();
        from = String(p.id);
        category = "";
        list();
        setStatus("Select a destination");
        s.browse?.();
      });
      main.querySelectorAll("[data-path]").forEach((b2) => b2.onclick = () => {
        index = +b2.dataset.path;
        plan();
        fitRoute();
      });
      if ($2("#locate")) btn("locate", () => {
        requested = true;
        track(true);
      });
      if ($2("#preview")) btn("preview", tour);
      if (manual && s.path) manualDeck(main, t, mode === "chair" ? t("Unverified wheelchair route. Ramps, steps, slopes and kerbs have not been surveyed.") : leg ? t("Estimated vehicle access · confirm permission and signs") + (leg.walk.length ? " · " + t("Park and walk") + " " + measure(length(leg.walk)) : "") : null);
      if (exitStart && s.path) steps();
      if ($2("#go")) {
        btn("go", () => {
          if (active) {
            stop();
            setStatus(from === "gps" ? s.loc ? "GPS" : "GPS pending" : "Manual preview");
            if (from === "gps" && !s.loc) plan();
            else render();
            map.draw();
            return;
          }
          begin();
        });
        if (live && recover && !pendingWalk) {
          $2("#turn").hidden = true;
          $2("#steps").textContent = t("GPS pending");
        } else if (pendingWalk || length(s.path) <= 1) {
          if ($2("#preview")) $2("#preview").hidden = true;
          $2("#turn").textContent = $2("#steps").textContent = t(pendingWalk ? "Waiting for a walking position" : "Near estimated entrance");
        } else steps();
      }
    }
    function begin() {
      expandTrip(true);
      s.reveal?.();
      if (exitStart) return;
      closeTour();
      requested = false;
      if (!s.path || length(s.path) < 1) return;
      if (from === "gps" && (!s.loc || Date.now() - lastFix > 25e3)) {
        requested = true;
        track();
        return;
      }
      if (from === "gps" && !confirm(t(mode === "chair" ? "Unverified wheelchair route. Ramps, steps, slopes and kerbs have not been surveyed." : "Route includes estimates. Confirm access on site."))) return;
      if (from === "gps") {
        returnPoint = [...s.path[0]];
        monitor.remember(returnPoint);
        monitor.lock(s.stayAwake);
      }
      if (from === "gps") tools.next.start();
      tools.suite.log();
      active = true;
      s.guiding = true;
      map.draw();
      fitRoute();
      render();
      if (from === "gps") $2("#tripContent").scrollTop = 0;
      if (!pack && navigator.onLine !== false) post("count", { id: s.dest.id }).catch(() => {
      });
      if (from !== "gps") setStatus("GPS required for live progress");
    }
    function finishTrip(manual = false) {
      s.forget17?.();
      s.return17?.(s.dest);
      s.arrived16?.(s.dest);
      if (active && from === "gps") {
        monitor.visit(s.dest);
        tools.suite.record();
      }
      stop();
      statusReached = true;
      setStatus(manual ? "Arrival confirmed by you" : arrival());
      s.path = s.drive = null;
      s.alternatives = [];
      route.paths = [];
      route.legs = [];
      leg = null;
      render();
      map.draw();
      map.fit([...s.dest.pts, route.b.point]);
      if (view3 && !s.reduced && s.dest.kind === "building") twin.lens(5, s.dest);
      $2("#tripContent").scrollTop = 0;
    }
    function resumeGuidance() {
      active = true;
      s.guiding = true;
      monitor.lock(s.stayAwake);
      render();
      fitRoute();
    }
    function switchToWalk(manual = false) {
      if (!active || from !== "gps" || !leg?.walk.length && !pendingWalk) return;
      const good = s.position && Date.now() - lastFix <= 25e3 && canStartHere(data, s.position, s.accuracy, "walk", strict);
      const remaining = leg?.walk;
      parked = true;
      index = 0;
      bad = 0;
      progress = 0;
      last = "";
      s.completed = null;
      handoff.reset();
      closeTour();
      window.speechSynthesis?.cancel();
      if (!good) {
        if (!remaining) return;
        pendingWalk = true;
        s.loc = null;
        leg = null;
        s.drive = null;
        s.offset = 0;
        s.path = remaining;
        route = { b: route.b, paths: [remaining] };
        render();
        fitRoute();
        setStatus("Waiting for a walking position");
        map.draw();
        return;
      }
      s.loc = s.position;
      showHelp("");
      plan();
      if (!s.path) {
        setStatus("No connected route");
        return;
      }
      if (length(s.path) <= 1 && s.accuracy <= 6 && dist(s.loc, route.b.point) < 5 && clearLine(s.loc, route.b.point, data)) {
        finishTrip();
        return;
      }
      setStatus(manual ? "Walking from parking" : "Parking reached · continue on foot");
      resumeGuidance();
      if (length(s.path) <= 1) {
        $2("#turn").hidden = true;
        setStatus("Near estimated entrance");
      }
    }
    function minutes(path, i, done = 0) {
      let l = route.legs?.[i];
      if (!l) return Math.max(0, length(path) - done) / (mode === "chair" ? 60 : monitor.pace());
      let f = length(l.first), n = length(l.drive);
      return Math.max(0, f - done) / monitor.pace() + Math.max(0, n - Math.max(0, done - f)) / (mode === "cycle" ? 150 : 210) + Math.max(0, length(l.walk) - Math.max(0, done - f - n)) / monitor.pace();
    }
    function fitRoute() {
      if (s.path) current().fit([...s.path, center(s.dest), ...exitStart && s.position ? [s.position] : []], true);
    }
    function speak(text) {
      if (!window.speechSynthesis) return;
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = s.v12?.rate ?? 1;
      utter.volume = s.v12?.volume ?? 1;
      utter.lang = hi ? "hi-IN" : kn ? "kn-IN" : "en-IN";
      speechSynthesis.cancel();
      speechSynthesis.speak(utter);
    }
    function steps(done = progress, preview = false, silent = false) {
      if (!preview && active && from === "gps" && recover) return;
      let instructions = turns(s.path);
      if (leg) {
        const split = length(leg.drive), first = length(leg.first);
        instructions = [...first ? [...turns(leg.first).slice(0, -1), [first, "Start driving"]] : [], ...turns(leg.drive).slice(0, -1).map(([m2, l]) => [first + m2, l]), ...leg.walk.length ? [[first + split, "Park and walk"], ...turns(leg.walk).map(([m2, l]) => [m2 + first + split, l])] : [[first + split, "Road stop"]]];
      }
      let rem = length(s.path) - done, up = instructions.filter(([n]) => n >= done - 1e-6), msg = ([n, l]) => t(l === "Road stop" ? route.b.gate?.status === "surveyed" ? "Entrance" : "Estimated approach" : l) + " · " + measure(Math.max(0, n - done));
      if (s.landmarks) {
        const original = msg;
        msg = (item) => original(item) + esc(tools.landmark(along(s.path, item[0])));
      }
      $2("#steps").innerHTML = '<progress max="1" value="' + done / length(s.path) + '"></progress><b>' + measure(rem) + " · " + duration(minutes(s.path, index, done)) + (exitStart ? "" : " · " + t("Arrival") + " " + new Date(Date.now() + minutes(s.path, index, done) * 6e4).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })) + "</b>";
      if (from !== "gps" && $2("#steps").closest(".previewDeck")) turnPages($2("#steps"), up.map(msg), t);
      else $2("#steps").insertAdjacentHTML("beforeend", "<p>" + t("Upcoming turns") + "<br>" + up.map(msg).join("<br>") + "</p>");
      if (active && !preview) {
        tools?.next.step(done, up[0]);
        monitor.update(rem, length(s.path), minutes(s.path, index, done), !s.paused && from === "gps");
        if (s.paused) {
          monitor.hold();
          $2("#turn").hidden = true;
          return;
        }
        if (from === "gps" && s.autoZoom && up.length && up[0][0] - done < 24 && zoomTurn !== String(up[0][0]) && !s.reduced && s.loc) {
          zoomTurn = String(up[0][0]);
          map.fit([s.loc, along(s.path, Math.min(length(s.path), done + 34))]);
        }
      }
      if (!active && !preview || !up.length) return;
      const cue = $2("#turn");
      cue.hidden = false;
      cue.textContent = s.cue16 = msg(up[0]);
      cue.dataset.cue16 = { "Left": "↰", "Right": "↱", "Road stop": "◎", "Park and walk": "P" }[up[0][1]] || "↑";
      cue.dataset.remaining = measure(rem) + " · " + duration(minutes(s.path, index, done));
      if (preview || silent) return;
      let key2 = up[0].join("/") + (up[0][0] - done < (s.v13?.adaptive ? leg ? 43 : 13 : 20));
      if (s.buzz && key2 !== hapticKey && from === "gps") {
        navigator.vibrate?.([60, 45, 60]);
        hapticKey = key2;
      }
      if (voice && key2 !== last && window.speechSynthesis) {
        let utter = new SpeechSynthesisUtterance(msg(up[0]).replace(" m", kn ? " ಮೀಟರ್" : " metres"));
        utter.rate = s.v12?.rate ?? 1;
        utter.volume = s.v12?.volume ?? 1;
        utter.lang = hi ? "hi-IN" : kn ? "kn-IN" : "en-IN";
        speechSynthesis.speak(utter);
        last = key2;
      }
    }
    let lastFix = 0, serial = 0, problem = "", focusNext = false;
    const localFile = ["file:", "content:", "blob:", "data:"].includes(location.protocol);
    const android = /Android/i.test(navigator.userAgent), windows = /Windows/i.test(navigator.userAgent);
    btn("pickStart", () => {
      const field2 = $2("#manualFrom");
      field2.innerHTML = $2("#from").innerHTML;
      field2.querySelector("[value=gps]")?.remove();
      field2.insertAdjacentHTML("afterbegin", '<option value="" selected disabled>' + t("Choose a starting point") + "</option>");
      field2.value = "";
      $2("#startChoice").showModal();
    });
    $2("#manualFrom").onchange = (e) => {
      const value = e.target.value;
      if (!value) return;
      $2("#startChoice").close();
      $2("#from").value = value;
      $2("#from").dispatchEvent(new Event("change", { bubbles: true }));
      expandTrip(true);
    };
    btn("helpGPS", () => {
      $2("#gpsAdvice").textContent = $2("#gpsDetail").textContent;
      $2("#helpDialog").showModal();
    });
    function showHelp(code) {
      problem = code;
      s.problem16 = code;
      s.issue17?.(code);
      s.signal16?.(code);
      const panel = $2("#gpsHelp");
      panel.hidden = !code || !!(s.dest && exitStart && ["road", "weak"].includes(code));
      if (!code) return;
      const msg = (en, ka) => kn ? ka : hi ? hindi[en] || en : en;
      let text = [];
      if (!s.dest) expandTrip(true);
      if (code === "policy" || window.self !== window.top) {
        text.push(msg("Open the campus page directly in a browser. If still blocked, the site owner must allow geolocation.", "ನಕ್ಷೆಯನ್ನು ನೇರವಾಗಿ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ. ಇನ್ನೂ ಸಮಸ್ಯೆ ಇದ್ದರೆ ಸೈಟ್ ನಿರ್ವಾಹಕರು ಸ್ಥಳಕ್ಕೆ ಅನುಮತಿ ನೀಡಬೇಕು."));
      }
      if (code === "insecure" || ["denied", "unavailable"].includes(code) && localFile) {
        text.push(localFile ? msg("This is a local file. If no prompt appears, open the HTTPS version or run it on localhost on this device.", "ಇದು ಸ್ಥಳೀಯ ಫೈಲ್. ಅನುಮತಿ ಕೇಳದಿದ್ದರೆ HTTPS ಅಥವಾ ಈ ಸಾಧನದ localhost ಬಳಸಿ.") : msg("Open the campus map over HTTPS or localhost on this device. A plain HTTP link to another computer cannot request location.", "ಈ ಸಾಧನದಲ್ಲಿ HTTPS ಅಥವಾ localhost ಬಳಸಿ. ಬೇರೆ ಕಂಪ್ಯೂಟರಿನ HTTP ವಿಳಾಸದಲ್ಲಿ ಸ್ಥಳ ಸಿಗುವುದಿಲ್ಲ."));
      }
      if (["denied", "unavailable", "timeout", "weak", "stale"].includes(code)) {
        if (android) text.push(msg("Turn on Location. In Android, allow your browser to use precise location while using the app.", "ಸ್ಥಳ ಆನ್ ಮಾಡಿ. ಆ್ಯಪ್ ಬಳಸುವಾಗ ಬ್ರೌಸರ್‌ಗೆ ನಿಖರ ಸ್ಥಳದ ಅನುಮತಿ ನೀಡಿ."));
        else if (windows) text.push(msg("Turn on Location services in Windows Settings → Privacy & security → Location.", "Windows Settings → Privacy & security → Location ನಲ್ಲಿ ಸ್ಥಳ ಸೇವೆ ಆನ್ ಮಾಡಿ."));
        else text.push(msg("Turn on device location and allow your browser to use it.", "ಸಾಧನದಲ್ಲಿ ಸ್ಥಳ ಆನ್ ಮಾಡಿ ಮತ್ತು ಬ್ರೌಸರ್‌ಗೆ ಅನುಮತಿ ನೀಡಿ."));
      }
      if (code === "denied") text.push(msg("Open site controls beside the address bar, set Location to Allow and retry.", "ವಿಳಾಸದ ಪಕ್ಕದ ಸೈಟ್ ಆಯ್ಕೆಗಳಲ್ಲಿ ಸ್ಥಳಕ್ಕೆ ಅನುಮತಿ ನೀಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."));
      if (code === "timeout" || code === "stale" || code === "last") text.push(msg("Waiting for a fresh position. Try outdoors with a clear view of the sky.", "ಹೊಸ ಸ್ಥಳಕ್ಕಾಗಿ ಕಾಯಲಾಗುತ್ತಿದೆ. ಹೊರಗೆ ಪ್ರಯತ್ನಿಸಿ."));
      if (code === "weak" || code === "road") {
        const acc = s.accuracy != null ? "±" + measure(Math.ceil(s.accuracy)) + " · " : "";
        text.unshift(acc + (code === "weak" ? msg("Approximate location. Navigation needs accuracy of 25 m or better. Try outdoors.", "ಅಂದಾಜು ಸ್ಥಳ. ಮಾರ್ಗದರ್ಶನಕ್ಕೆ 25 ಮೀ ಅಥವಾ ಉತ್ತಮ ನಿಖರತೆ ಬೇಕು. ಹೊರಗೆ ಪ್ರಯತ್ನಿಸಿ.") : msg("Your location is visible. Move to a mapped path or choose a nearby starting place.", "ನಿಮ್ಮ ಸ್ಥಳ ಕಾಣುತ್ತಿದೆ. ನಕ್ಷೆಯಲ್ಲಿರುವ ದಾರಿಗೆ ಹೋಗಿ ಅಥವಾ ಹತ್ತಿರದ ಪ್ರಾರಂಭ ಸ್ಥಳ ಆರಿಸಿ.")));
      }
      if (code === "outside") text.push(msg("Your device reports a point outside the campus boundary. Check precise location and try outdoors.", "ನಿಮ್ಮ ಸಾಧನವು ಆವರಣದ ಹೊರಗಿನ ಸ್ಥಳ ತೋರಿಸುತ್ತಿದೆ. ನಿಖರ ಸ್ಥಳ ಪರಿಶೀಲಿಸಿ."));
      $2("#pickStart").hidden = active || !!exitStart;
      $2("#gpsDetail").textContent = text.join("\n");
      $2("#retryGPS").hidden = code === "road";
    }
    function forgetPosition() {
      priorFix = null;
      field.reset();
      setExit(null);
      s.position = s.loc = null;
      s.accuracy = null;
      lastFix = 0;
      $2("#recenter").hidden = true;
    }
    function stopTracking() {
      s.cancel16?.();
      s.cancel17?.();
      clearWatch();
      forgetPosition();
      showHelp("");
      requested = false;
      parked = false;
      focusNext = false;
    }
    function clearWatch() {
      serial++;
      if (watch != null) try {
        navigator.geolocation.clearWatch(watch);
      } catch {
      }
      watch = null;
      $2("#gps").setAttribute("aria-pressed", "false");
    }
    function lost(reason, code = "stale", keepPin = false) {
      if (active && from === "gps" && !s.paused) recover = true;
      const oldExit = exitStart?.choice, hadPosition = !!s.position;
      if (!keepPin) {
        const keep = exitStart && s.dest && s.path && !active && watch != null && ["stale", "timeout", "unavailable"].includes(code) ? exitStart : null;
        forgetPosition();
        if (keep) setExit(keep, true);
      }
      s.loc = null;
      monitor.hold();
      if (keepPin && code !== "last") setExit(matchExit(), chosenExit);
      const changed = problem !== code || oldExit !== exitStart?.choice || hadPosition !== !!s.position;
      showHelp(code);
      setStatus(from === "gps" ? reason : "Manual preview");
      map.draw();
      if (changed && !$2("#issue")?.open && ["denied", "policy", "insecure", "timeout", "unavailable"].includes(code)) $2("#tripContent").scrollTop = 0;
      if ($2("#issue")?.open && !active && !changed) return;
      if (from === "gps" && s.dest) {
        if (active) {
          window.speechSynthesis?.cancel();
          $2("#turn").textContent = t(reason);
          if ($2("#repeatTurn")) $2("#repeatTurn").disabled = true;
          if ($2("#steps")) $2("#steps").textContent = t(reason);
        } else if (changed || !exitStart && s.path) {
          plan();
          if (exitStart && s.path) fitRoute();
        }
      }
    }
    function track(focus = false) {
      clearWatch();
      const session = serial;
      focusNext = focus;
      showHelp("");
      function blocked(code) {
        stopTracking();
        stop();
        lost({ denied: "Location denied", policy: "Location blocked by page policy", insecure: "GPS needs a secure page", unavailable: "GPS unavailable" }[code], code);
      }
      if (window.isSecureContext === false) return blocked("insecure");
      const policy = document.permissionsPolicy || document.featurePolicy;
      if (policy?.allowsFeature?.("geolocation") === false) return blocked("policy");
      let provider;
      try {
        provider = navigator.geolocation;
      } catch {
        return blocked("denied");
      }
      if (typeof provider?.watchPosition !== "function") return blocked("unavailable");
      $2("#gps").setAttribute("aria-pressed", "true");
      setStatus("GPS pending");
      let newest = 0;
      const epochMS = (value) => Number.isFinite(value) && value >= 1e15 ? value / 1e3 : value;
      function fix({ coords, timestamp: rawTime }) {
        const timestamp = epochMS(rawTime);
        if (session !== serial) return;
        if (timestamp < newest) return;
        const { latitude, longitude, accuracy } = coords;
        if (![latitude, longitude, accuracy, timestamp].every(Number.isFinite) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || accuracy < 0 || Date.now() - timestamp > 2e4 || timestamp > Date.now() + 5e3) return lost("Weak GPS", "stale");
        newest = timestamp;
        if (accuracy > 100) return lost("Weak GPS", "weak");
        let p = local(latitude, longitude);
        s.raw16 = p.slice();
        if (s.smooth && priorFix && timestamp - priorFix.at < 5e3 && timestamp > priorFix.at && accuracy <= 16 && accuracy >= priorFix.a && dist(p, priorFix.p) < Math.min(4, accuracy * 0.5)) {
          const w = Math.min(0.68, Math.max(0.12, 0.68 - dist(p, priorFix.p) * 0.16));
          const filtered = p.map((v, i) => v * (1 - w) + priorFix.p[i] * w);
          if (clearLine(p, filtered, data) && canStartHere(data, p, accuracy, parked ? "walk" : mode, strict) && canStartHere(data, filtered, accuracy, parked ? "walk" : mode, strict)) p = filtered;
        }
        tools?.next.boundary(p, accuracy);
        if (!inside(p, data.places.find((p2) => p2.kind === "boundary").pts)) return lost("Outside campus", "outside");
        const first = !s.position;
        priorFix = { p, at: timestamp, a: accuracy };
        s.position = p;
        s.accuracy = accuracy;
        lastFix = timestamp;
        $2("#recenter").hidden = false;
        s.sample16?.(p, accuracy, timestamp);
        s.sample17?.(p, accuracy, timestamp);
        const m2 = from === "gps" && !parked ? mode : "walk";
        const reachable = canStartHere(data, p, accuracy, m2, strict);
        if (focusNext || first && !active && (!s.dest || accuracy > 25 || !reachable)) {
          focusNext = false;
          closeTour();
          map.fit([p]);
        }
        if (!s.paused) tools?.next.observe(p, timestamp, accuracy);
        if (!s.paused) field.observe(p, timestamp, accuracy, active);
        if (!s.lock16 && active && !s.paused && s.v12?.spin && field.state.heading != null && !s.reduced && accuracy <= 16) map.heading(field.state.heading);
        if (accuracy > 25) return lost("Weak GPS", "weak", true);
        if (active && s.paused) {
          s.loc = reachable ? p : null;
          map.draw();
          setStatus("Paused");
          return;
        }
        if (active && from === "gps" && leg?.walk.length) {
          const decision = handoff.observe(data, leg, p, accuracy, coords.speed, timestamp);
          if (decision === "walk") return switchToWalk();
          if (decision === "confirm") {
            bad = 0;
            s.loc = null;
            showHelp("");
            setStatus("On the walking route? Confirm parking to continue on foot.");
            $2("#turn").textContent = t(status);
            map.draw();
            return;
          }
        }
        if (!reachable) return lost("Too far from road · position shown", "road", true);
        const leavingExit = !!exitStart;
        setExit(null);
        s.loc = p;
        showHelp("");
        if (from === "gps" && !statusReached) setStatus("GPS ±" + Math.round(coords.accuracy) + " m");
        if (!s.lock16 && from === "gps" && heading && Number.isFinite(coords.heading)) map.heading(coords.heading);
        map.draw();
        if (!s.dest || from !== "gps") return;
        if (active && $2("#tour")) closeTour();
        if (!active) {
          if (statusReached || !leavingExit && (document.activeElement?.matches("textarea,#endpoint") || $2("#issue")?.open || $2("#tour"))) return;
          plan();
          if (requested && s.path) begin();
          else if ((first || leavingExit) && s.path) fitRoute();
          return;
        }
        if (pendingWalk) return switchToWalk(true);
        monitor.observe(p, timestamp, accuracy, mode === "walk" || parked);
        if (recover) {
          const next = journey(data, p, s.dest, strict, mode, parked);
          if (next.paths.length) {
            index = 0;
            plan();
            resumeGuidance();
            setStatus("GPS restored");
          } else {
            setStatus("No connected route");
            return;
          }
        }
        if (!leg?.walk.length && dist(p, route.b.point) < (s.v13?.arrival || 5) && coords.accuracy <= 6 && clearLine(p, route.b.point, data)) {
          finishTrip();
          return;
        }
        if (s.path.length < 2 || length(s.path) <= 1) {
          if (dist(p, route.b.point) > 10) {
            plan();
            if (s.path && length(s.path) > 1) {
              resumeGuidance();
            }
          }
          return;
        }
        let es = edges([leg ? leg.drive : s.path]), near = snap(p, es);
        if (near.d > Math.max(10, coords.accuracy) || !clearLine(p, near.point, data)) {
          field.advance(progress, progress, s.path, true);
          if (++bad >= 2) {
            tools?.next.off();
            monitor.deviation(s.dest, near.d);
            index = 0;
            plan();
            setStatus("Route changed");
            if (s.path && length(s.path) > 1) {
              resumeGuidance();
            }
          }
          return;
        }
        bad = 0;
        s.completed = [...s.path.slice(0, (leg ? s.offset : 0) + es.indexOf(near.e) + 1), near.point];
        field.advance(length(s.completed), progress, s.path, false);
        progress = length(s.completed);
        map.draw();
        steps();
      }
      try {
        s.request17 = () => {
          try {
            provider.getCurrentPosition?.((result) => {
              if (session === serial && s.adapt17 && epochMS(result.timestamp) > lastFix) fix(result);
            }, () => {
            }, { enableHighAccuracy: true, maximumAge: 0, timeout: 8e3 });
          } catch {
          }
        };
        const handle = provider.watchPosition(fix, (e) => {
          if (session !== serial) return;
          if (e.code === 1) return blocked("denied");
          if (e.code === 3) return lost("GPS timed out", "timeout");
          lost("GPS unavailable", "unavailable");
        }, { enableHighAccuracy: !s.eco, maximumAge: s.eco ? 5e3 : s.adapt17 ? 0 : 2e3, timeout: 2e4 });
        if (session === serial) watch = handle;
        else provider.clearWatch(handle);
      } catch (e) {
        if (session === serial) blocked(["SecurityError", "NotAllowedError"].includes(e.name) ? "denied" : "unavailable");
      }
    }
    btn("retryGPS", () => {
      if (from === "gps") {
        requested = false;
        track(true);
      }
    });
    setInterval(() => {
      if (!s.position) return;
      const age = Date.now() - lastFix;
      if (age > 6e4) lost("Location lost · retry GPS");
      else if (age > 25e3 && problem !== "last") {
        s.accuracy = Math.max(26, s.accuracy);
        lost("Last known position · waiting for GPS", "last", true);
      }
    }, 5e3);
    let backgroundAt = null;
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        backgroundAt = watch != null ? Date.now() : null;
        return;
      }
      const since = backgroundAt;
      backgroundAt = null;
      if (since == null || watch == null || from !== "gps" || Date.now() - since < 25e3 || Date.now() - lastFix < 25e3) return;
      if (s.position) lost("Last known position · waiting for GPS", "last", Date.now() - lastFix <= 6e4);
      track();
    });
    let resumeGPS = false;
    addEventListener("pagehide", () => {
      resumeGPS = watch != null;
      clearWatch();
      closeTour();
    });
    addEventListener("pageshow", (e) => {
      if (e.persisted && resumeGPS && from === "gps") {
        forgetPosition();
        if (s.dest && !active) plan();
        map.draw();
        track();
      }
    });
    function settings() {
      let fields = ["Large text", "High contrast", "Reduced motion", "Heading up", "Voice", "Avoid estimated junctions and approaches"];
      let states = [s.large, document.body.classList.contains("contrast"), s.reduced, heading, voice, strict];
      let check2 = (k, v) => '<label><input type="checkbox" ' + (v ? "checked" : "") + ">" + t(k) + "</label>";
      $2("#preferences").innerHTML = "<h2>" + t("Settings") + "</h2>" + fields.map((k, i) => check2(k, states[i])).join("") + "<h3>" + t("Layers") + "</h3>" + layers.map((k) => check2(k, !s.hidden.has(k))).join("") + "<h3>" + t("Photos") + '</h3><div class="gallery">' + Array.from({ length: 25 }, (_, i) => [11, 24].includes(i + 1) ? "" : photo(i + 1)).join("") + "</div><p>SIET · Tumakuru<br>" + t("Route includes estimates. Confirm access on site.") + "</p>" + (pack ? "" : '<a href="/admin.html">' + t("Admin") + "</a>");
      if (!strictReady) {
        const box = $2("#preferences").querySelectorAll("input")[5];
        box.disabled = true;
        box.setAttribute("aria-describedby", "surveyLimit");
        const reason = document.createElement("p");
        reason.id = "surveyLimit";
        reason.textContent = t("Surveyed routes unavailable. At least two places need surveyed entrances.");
        box.closest("label").after(reason);
      }
      $2("#preferences").querySelectorAll("input").forEach((el, i) => el.onchange = () => {
        let v = el.checked;
        if (i === 0) {
          s.large = v;
          document.body.classList.toggle("large", v);
        }
        if (i === 1) document.body.classList.toggle("contrast", v);
        if (i === 2) {
          s.reduced = v;
          tools.suite.update();
        }
        if (i === 3) {
          heading = v;
          if (!v) map.rotate(null);
        }
        if (i === 4) {
          voice = v;
          if (!v) window.speechSynthesis?.cancel();
          else if (active) {
            last = "";
            steps();
          }
        }
        if (i === 5) {
          strict = v && strictReady;
          index = 0;
          if (s.dest) {
            plan();
            if (s.path) fitRoute();
          }
        }
        if (i >= 6) s.hidden[v ? "delete" : "add"](layers[i - 6]);
        remember();
        map.draw();
      });
      $2("#settings").showModal();
    }
    btn("opts", settings);
    document.querySelectorAll("[aria-label]").forEach((el) => el.dataset.label = el.getAttribute("aria-label"));
    btn("lang", () => {
      let writing = $2("#issue")?.open;
      closeTour();
      if (hi) {
        hi = false;
        kn = false;
      } else kn = !kn;
      refreshLanguage(writing);
    });
    function refreshLanguage(writing) {
      $2("#sheetToggle").textContent = t($2("#tripContent").hidden ? "Route details" : "Minimise");
      document.querySelectorAll("[data-label]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.label)));
      $2("#hint").textContent = t("Drag to orbit · Scroll to zoom");
      $2("#foot").textContent = t(twin?.ground ? "Aerial" : "Walk");
      s.kn = kn;
      document.documentElement.lang = hi ? "hi" : kn ? "kn" : "en";
      $2("#tools").textContent = kn ? "ಸಾಧನ" : t("Tools");
      $2("#lang").textContent = hi ? "English" : kn ? "English" : "Kannada";
      document.querySelectorAll("[data-t]").forEach((el) => {
        var _a;
        (_a = el.dataset).t || (_a.t = el.textContent);
        el.textContent = t(el.dataset.t);
      });
      q.placeholder = t("Search places");
      setStatus(status);
      showHelp(problem);
      if (s.dest) render();
      else list();
      if (writing) {
        $2(".deckTabs [data-section=actions]")?.click();
        $2("#issue").open = true;
      }
      ;
      remember();
      map.draw();
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !document.body.classList.contains("atHome") && !document.querySelector("dialog[open]") && !e.target.matches("input,textarea,select")) {
        e.preventDefault();
        s.browse?.();
      }
      if (e.key === "Escape" && $2("#tour")) {
        closeTour();
        fitRoute();
      }
    });
    function clearRoute() {
      s.forget17?.();
      q.value = "";
      category = "";
      list();
      map.home();
      if (from !== "gps" || watch == null) setStatus("Select a destination");
    }
    btn("clear", () => {
      q.value = "";
      category = "";
      refreshPlaces();
      q.focus();
    });
    btn("endRoute", clearRoute);
    btn("reportMenu", () => {
      expandTrip(true);
      const issue = $2("#issue");
      if (issue) {
        $2(".deckTabs [data-section=actions]")?.click();
        issue.open = true;
        issue.scrollIntoView({ block: "start" });
      }
    });
    btn("view", () => {
      if (!twin) {
        if (scenePending) {
          sceneWanted = !sceneWanted;
          $2("#view").textContent = sceneWanted ? "…" : "2D";
        } else loadScene(true);
        return;
      }
      switchWorld(!view3);
    });
    btn("plus", () => map.zoom(1.3));
    btn("minus", () => map.zoom(0.77));
    btn("rotate", () => map.rotate(Math.PI / 6));
    btn("compass", () => {
      heading = false;
      map.rotate(null);
    });
    btn("recenter", () => {
      if (s.position) {
        closeTour();
        map.fit([s.position]);
      }
    });
    btn("reset", map.home);
    btn("gps", () => {
      if (watch != null) {
        stopTracking();
        setStatus("GPS off");
        if (s.dest && from === "gps") plan();
        map.draw();
        return;
      }
      from = "gps";
      parked = false;
      index = 0;
      if (s.dest) plan();
      else syncBar();
      track(true);
    });
    q.oninput = () => {
      category = "";
      refreshPlaces();
    };
    $2("#directory").addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
      const typing = e.target === q;
      if (typing && e.key === "Enter") {
        e.preventDefault();
        if (q.value.trim() || category) $2("#hits .item")?.click();
        return;
      }
      if (!["ArrowUp", "ArrowDown"].includes(e.key) || !typing && !e.target.matches("#hits .item")) return;
      const items = [...$2("#hits").querySelectorAll(".item")];
      if (!items.length) return;
      e.preventDefault();
      const index2 = items.indexOf(e.target);
      const next = typing ? e.key === "ArrowDown" ? 0 : items.length - 1 : index2 + (e.key === "ArrowDown" ? 1 : -1);
      (items[next] || q).focus();
    });
    list();
    setStatus("Select a destination");
    tools = campusTools({
      manualPin: (p) => setPin(p, true),
      loadScene,
      minutes,
      fitRoute,
      refreshPlaces,
      expandTrip,
      field,
      pinAt: (point) => {
        s.reveal?.();
        switchWorld(false);
        setPin(point);
      },
      twin: () => twin,
      pickPath: (i) => {
        if (route?.paths[i] && i !== index) {
          index = i;
          plan();
          fitRoute();
        }
      },
      data,
      places,
      s,
      esc,
      name,
      options,
      post,
      pack,
      map,
      choose,
      photoURL,
      view: (on2) => switchWorld(on2),
      state: () => ({ from, mode, strict, active, watch, lastFix, origin: origin(), kn, hi, leg, route, index, view3, progress }),
      language: (lang) => {
        hi = lang === "hi";
        kn = lang === "kn";
        refreshLanguage($2("#issue")?.open);
      },
      locate: () => {
        s.reveal?.();
        if (from !== "gps") {
          from = "gps";
          if (s.dest) plan();
          else syncBar();
        }
        if (watch == null) track(true);
      },
      preview: () => {
        if (s.path && $2("#steps")) tour();
      },
      manual: openRoute,
      t,
      liveRoute: (b, m2) => {
        from = "gps";
        mode = m2;
        choose(b);
        if (watch == null) track();
      },
      pin: () => {
        switchWorld(false);
        s.dropPin = setPin;
        setStatus("Tap the map near a path");
      },
      fly: () => {
        if (!twin || s.reduced) return false;
        switchWorld(true);
        twin.flyover();
        return true;
      },
      monitor,
      settingsKey: prefsKey,
      languageCode: () => hi ? "hi" : kn ? "kn" : "en",
      startAt: (p) => {
        s.reveal?.();
        stopTracking();
        from = String(p.id);
        category = "";
        list();
        setStatus("Select a destination");
        s.browse?.();
      },
      reset: () => {
        $2("#clear").click();
      },
      searchText: (text) => {
        s.reveal?.();
        s.browse?.();
        q.value = text;
        q.dispatchEvent(new Event("input"));
      },
      runTrip: (a, b) => journey(data, a, b, strict, "walk"),
      refresh: () => {
        if (s.dest) {
          plan();
          fitRoute();
        } else list();
      },
      onUpdate: () => {
        stop();
        stopTracking();
        s.path = null;
        s.drive = null;
        map.draw();
        setStatus("Map updated · reload before continuing");
        main.innerHTML = '<p class="warn">New campus data is available. Reload the map to check for closures.</p><button class="primary" id="reloadNow">Reload map</button>';
        $2("#reloadNow").onclick = () => location.reload();
        document.body.classList.add("needsUpdate");
      },
      guest: () => {
        returnPoint = null;
        custom = null;
        tools.clearDoor();
        stopTracking();
        from = "gps";
        list();
      }
    });
    if (saved.hi === true) {
      hi = true;
      refreshLanguage(false);
    } else if (saved.kn === true) $2("#lang").click();
    monitor.attach(tools);
    translateInterface(() => hi ? "hi" : kn ? "kn" : "en", t);
    installAtlas(pack, s, t);
    tools.launch();
    if (!pack && navigator.onLine !== false) post("count", {}).catch(() => {
    });
    if (!pack && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {
    });
  }
  start().catch((e) => {
    console.error(e);
    if (pack && !pack.lite) {
      try {
        const u = new URL(location.href);
        if (!u.searchParams.has("lite") && Date.now() - Number(sessionStorage.getItem("atlas.failure17")) > 6e4) {
          sessionStorage.setItem("atlas.failure17", String(Date.now()));
          u.searchParams.set("lite", "1");
          location.replace(u.href);
          return;
        }
      } catch {
      }
    }
    document.getElementById("splash13").hidden = true;
    document.getElementById("status").textContent = "Unable to open campus · Reload to retry / ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ";
  });
})();
