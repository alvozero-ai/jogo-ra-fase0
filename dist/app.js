(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // node_modules/js-aruco2/src/cv.js
  var require_cv = __commonJS({
    "node_modules/js-aruco2/src/cv.js"(exports) {
      var CV = CV || {};
      exports.CV = CV;
      CV.Image = function(width, height, data) {
        this.width = width || 0;
        this.height = height || 0;
        this.data = data || [];
      };
      CV.grayscale = function(imageSrc, imageDst) {
        var src = imageSrc.data, dst = imageDst.data, len = src.length, i = 0, j = 0;
        for (; i < len; i += 4) {
          dst[j++] = src[i] * 0.299 + src[i + 1] * 0.587 + src[i + 2] * 0.114 + 0.5 & 255;
        }
        imageDst.width = imageSrc.width;
        imageDst.height = imageSrc.height;
        return imageDst;
      };
      CV.threshold = function(imageSrc, imageDst, threshold) {
        var src = imageSrc.data, dst = imageDst.data, len = src.length, tab = [], i;
        for (i = 0; i < 256; ++i) {
          tab[i] = i <= threshold ? 0 : 255;
        }
        for (i = 0; i < len; ++i) {
          dst[i] = tab[src[i]];
        }
        imageDst.width = imageSrc.width;
        imageDst.height = imageSrc.height;
        return imageDst;
      };
      CV.adaptiveThreshold = function(imageSrc, imageDst, kernelSize, threshold) {
        var src = imageSrc.data, dst = imageDst.data, len = src.length, tab = [], i;
        CV.stackBoxBlur(imageSrc, imageDst, kernelSize);
        for (i = 0; i < 768; ++i) {
          tab[i] = i - 255 <= -threshold ? 255 : 0;
        }
        for (i = 0; i < len; ++i) {
          dst[i] = tab[src[i] - dst[i] + 255];
        }
        imageDst.width = imageSrc.width;
        imageDst.height = imageSrc.height;
        return imageDst;
      };
      CV.otsu = function(imageSrc) {
        var src = imageSrc.data, len = src.length, hist = [], threshold = 0, sum = 0, sumB = 0, wB = 0, wF = 0, max = 0, mu, between, i;
        for (i = 0; i < 256; ++i) {
          hist[i] = 0;
        }
        for (i = 0; i < len; ++i) {
          hist[src[i]]++;
        }
        for (i = 0; i < 256; ++i) {
          sum += hist[i] * i;
        }
        for (i = 0; i < 256; ++i) {
          wB += hist[i];
          if (0 !== wB) {
            wF = len - wB;
            if (0 === wF) {
              break;
            }
            sumB += hist[i] * i;
            mu = sumB / wB - (sum - sumB) / wF;
            between = wB * wF * mu * mu;
            if (between > max) {
              max = between;
              threshold = i;
            }
          }
        }
        return threshold;
      };
      CV.stackBoxBlurMult = [1, 171, 205, 293, 57, 373, 79, 137, 241, 27, 391, 357, 41, 19, 283, 265];
      CV.stackBoxBlurShift = [0, 9, 10, 11, 9, 12, 10, 11, 12, 9, 13, 13, 10, 9, 13, 13];
      CV.BlurStack = function() {
        this.color = 0;
        this.next = null;
      };
      CV.stackBoxBlur = function(imageSrc, imageDst, kernelSize) {
        var src = imageSrc.data, dst = imageDst.data, height = imageSrc.height, width = imageSrc.width, heightMinus1 = height - 1, widthMinus1 = width - 1, size = kernelSize + kernelSize + 1, radius = kernelSize + 1, mult = CV.stackBoxBlurMult[kernelSize], shift = CV.stackBoxBlurShift[kernelSize], stack, stackStart, color, sum, pos, start, p, x, y, i;
        stack = stackStart = new CV.BlurStack();
        for (i = 1; i < size; ++i) {
          stack = stack.next = new CV.BlurStack();
        }
        stack.next = stackStart;
        pos = 0;
        for (y = 0; y < height; ++y) {
          start = pos;
          color = src[pos];
          sum = radius * color;
          stack = stackStart;
          for (i = 0; i < radius; ++i) {
            stack.color = color;
            stack = stack.next;
          }
          for (i = 1; i < radius; ++i) {
            stack.color = src[pos + i];
            sum += stack.color;
            stack = stack.next;
          }
          stack = stackStart;
          for (x = 0; x < width; ++x) {
            dst[pos++] = sum * mult >>> shift;
            p = x + radius;
            p = start + (p < widthMinus1 ? p : widthMinus1);
            sum -= stack.color - src[p];
            stack.color = src[p];
            stack = stack.next;
          }
        }
        for (x = 0; x < width; ++x) {
          pos = x;
          start = pos + width;
          color = dst[pos];
          sum = radius * color;
          stack = stackStart;
          for (i = 0; i < radius; ++i) {
            stack.color = color;
            stack = stack.next;
          }
          for (i = 1; i < radius; ++i) {
            stack.color = dst[start];
            sum += stack.color;
            stack = stack.next;
            start += width;
          }
          stack = stackStart;
          for (y = 0; y < height; ++y) {
            dst[pos] = sum * mult >>> shift;
            p = y + radius;
            p = x + (p < heightMinus1 ? p : heightMinus1) * width;
            sum -= stack.color - dst[p];
            stack.color = dst[p];
            stack = stack.next;
            pos += width;
          }
        }
        return imageDst;
      };
      CV.gaussianBlur = function(imageSrc, imageDst, imageMean, kernelSize) {
        var kernel = CV.gaussianKernel(kernelSize);
        imageDst.width = imageSrc.width;
        imageDst.height = imageSrc.height;
        imageMean.width = imageSrc.width;
        imageMean.height = imageSrc.height;
        CV.gaussianBlurFilter(imageSrc, imageMean, kernel, true);
        CV.gaussianBlurFilter(imageMean, imageDst, kernel, false);
        return imageDst;
      };
      CV.gaussianBlurFilter = function(imageSrc, imageDst, kernel, horizontal) {
        var src = imageSrc.data, dst = imageDst.data, height = imageSrc.height, width = imageSrc.width, pos = 0, limit = kernel.length >> 1, cur, value, i, j, k;
        for (i = 0; i < height; ++i) {
          for (j = 0; j < width; ++j) {
            value = 0;
            for (k = -limit; k <= limit; ++k) {
              if (horizontal) {
                cur = pos + k;
                if (j + k < 0) {
                  cur = pos;
                } else if (j + k >= width) {
                  cur = pos;
                }
              } else {
                cur = pos + k * width;
                if (i + k < 0) {
                  cur = pos;
                } else if (i + k >= height) {
                  cur = pos;
                }
              }
              value += kernel[limit + k] * src[cur];
            }
            dst[pos++] = horizontal ? value : value + 0.5 & 255;
          }
        }
        return imageDst;
      };
      CV.gaussianKernel = function(kernelSize) {
        var tab = [
          [1],
          [0.25, 0.5, 0.25],
          [0.0625, 0.25, 0.375, 0.25, 0.0625],
          [0.03125, 0.109375, 0.21875, 0.28125, 0.21875, 0.109375, 0.03125]
        ], kernel = [], center, sigma, scale2X, sum, x, i;
        if (kernelSize <= 7 && kernelSize % 2 === 1) {
          kernel = tab[kernelSize >> 1];
        } else {
          center = (kernelSize - 1) * 0.5;
          sigma = 0.8 + 0.3 * (center - 1);
          scale2X = -0.5 / (sigma * sigma);
          sum = 0;
          for (i = 0; i < kernelSize; ++i) {
            x = i - center;
            sum += kernel[i] = Math.exp(scale2X * x * x);
          }
          sum = 1 / sum;
          for (i = 0; i < kernelSize; ++i) {
            kernel[i] *= sum;
          }
        }
        return kernel;
      };
      CV.findContours = function(imageSrc, binary) {
        var width = imageSrc.width, height = imageSrc.height, contours = [], src, deltas, pos, pix, nbd, outer, hole, i, j;
        src = CV.binaryBorder(imageSrc, binary);
        deltas = CV.neighborhoodDeltas(width + 2);
        pos = width + 3;
        nbd = 1;
        for (i = 0; i < height; ++i, pos += 2) {
          for (j = 0; j < width; ++j, ++pos) {
            pix = src[pos];
            if (0 !== pix) {
              outer = hole = false;
              if (1 === pix && 0 === src[pos - 1]) {
                outer = true;
              } else if (pix >= 1 && 0 === src[pos + 1]) {
                hole = true;
              }
              if (outer || hole) {
                ++nbd;
                contours.push(CV.borderFollowing(src, pos, nbd, { x: j, y: i }, hole, deltas));
              }
            }
          }
        }
        return contours;
      };
      CV.borderFollowing = function(src, pos, nbd, point, hole, deltas) {
        var contour = [], pos1, pos3, pos4, s, s_end, s_prev;
        contour.hole = hole;
        s = s_end = hole ? 0 : 4;
        do {
          s = s - 1 & 7;
          pos1 = pos + deltas[s];
          if (src[pos1] !== 0) {
            break;
          }
        } while (s !== s_end);
        if (s === s_end) {
          src[pos] = -nbd;
          contour.push({ x: point.x, y: point.y });
        } else {
          pos3 = pos;
          s_prev = s ^ 4;
          while (true) {
            s_end = s;
            do {
              pos4 = pos3 + deltas[++s];
            } while (src[pos4] === 0);
            s &= 7;
            if (s - 1 >>> 0 < s_end >>> 0) {
              src[pos3] = -nbd;
            } else if (src[pos3] === 1) {
              src[pos3] = nbd;
            }
            contour.push({ x: point.x, y: point.y });
            s_prev = s;
            point.x += CV.neighborhood[s][0];
            point.y += CV.neighborhood[s][1];
            if (pos4 === pos && pos3 === pos1) {
              break;
            }
            pos3 = pos4;
            s = s + 4 & 7;
          }
        }
        return contour;
      };
      CV.neighborhood = [[1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1]];
      CV.neighborhoodDeltas = function(width) {
        var deltas = [], len = CV.neighborhood.length, i = 0;
        for (; i < len; ++i) {
          deltas[i] = CV.neighborhood[i][0] + CV.neighborhood[i][1] * width;
        }
        return deltas.concat(deltas);
      };
      CV.approxPolyDP = function(contour, epsilon) {
        var slice = { start_index: 0, end_index: 0 }, right_slice = { start_index: 0, end_index: 0 }, poly = [], stack = [], len = contour.length, pt, start_pt, end_pt, dist, max_dist, le_eps, dx, dy, i, j, k;
        epsilon *= epsilon;
        k = 0;
        for (i = 0; i < 3; ++i) {
          max_dist = 0;
          k = (k + right_slice.start_index) % len;
          start_pt = contour[k];
          if (++k === len) {
            k = 0;
          }
          for (j = 1; j < len; ++j) {
            pt = contour[k];
            if (++k === len) {
              k = 0;
            }
            dx = pt.x - start_pt.x;
            dy = pt.y - start_pt.y;
            dist = dx * dx + dy * dy;
            if (dist > max_dist) {
              max_dist = dist;
              right_slice.start_index = j;
            }
          }
        }
        if (max_dist <= epsilon) {
          poly.push({ x: start_pt.x, y: start_pt.y });
        } else {
          slice.start_index = k;
          slice.end_index = right_slice.start_index += slice.start_index;
          right_slice.start_index -= right_slice.start_index >= len ? len : 0;
          right_slice.end_index = slice.start_index;
          if (right_slice.end_index < right_slice.start_index) {
            right_slice.end_index += len;
          }
          stack.push({ start_index: right_slice.start_index, end_index: right_slice.end_index });
          stack.push({ start_index: slice.start_index, end_index: slice.end_index });
        }
        while (stack.length !== 0) {
          slice = stack.pop();
          end_pt = contour[slice.end_index % len];
          start_pt = contour[k = slice.start_index % len];
          if (++k === len) {
            k = 0;
          }
          if (slice.end_index <= slice.start_index + 1) {
            le_eps = true;
          } else {
            max_dist = 0;
            dx = end_pt.x - start_pt.x;
            dy = end_pt.y - start_pt.y;
            for (i = slice.start_index + 1; i < slice.end_index; ++i) {
              pt = contour[k];
              if (++k === len) {
                k = 0;
              }
              dist = Math.abs((pt.y - start_pt.y) * dx - (pt.x - start_pt.x) * dy);
              if (dist > max_dist) {
                max_dist = dist;
                right_slice.start_index = i;
              }
            }
            le_eps = max_dist * max_dist <= epsilon * (dx * dx + dy * dy);
          }
          if (le_eps) {
            poly.push({ x: start_pt.x, y: start_pt.y });
          } else {
            right_slice.end_index = slice.end_index;
            slice.end_index = right_slice.start_index;
            stack.push({ start_index: right_slice.start_index, end_index: right_slice.end_index });
            stack.push({ start_index: slice.start_index, end_index: slice.end_index });
          }
        }
        return poly;
      };
      CV.warp = function(imageSrc, imageDst, contour, warpSize) {
        var src = imageSrc.data, dst = imageDst.data, width = imageSrc.width, height = imageSrc.height, pos = 0, sx1, sx2, dx1, dx2, sy1, sy2, dy1, dy2, p1, p2, p3, p4, m, r2, s, t, u, v, w, x, y, i, j;
        m = CV.getPerspectiveTransform(contour, warpSize - 1);
        r2 = m[8];
        s = m[2];
        t = m[5];
        for (i = 0; i < warpSize; ++i) {
          r2 += m[7];
          s += m[1];
          t += m[4];
          u = r2;
          v = s;
          w = t;
          for (j = 0; j < warpSize; ++j) {
            u += m[6];
            v += m[0];
            w += m[3];
            x = v / u;
            y = w / u;
            sx1 = x >>> 0;
            sx2 = sx1 === width - 1 ? sx1 : sx1 + 1;
            dx1 = x - sx1;
            dx2 = 1 - dx1;
            sy1 = y >>> 0;
            sy2 = sy1 === height - 1 ? sy1 : sy1 + 1;
            dy1 = y - sy1;
            dy2 = 1 - dy1;
            p1 = p2 = sy1 * width;
            p3 = p4 = sy2 * width;
            dst[pos++] = dy2 * (dx2 * src[p1 + sx1] + dx1 * src[p2 + sx2]) + dy1 * (dx2 * src[p3 + sx1] + dx1 * src[p4 + sx2]) & 255;
          }
        }
        imageDst.width = warpSize;
        imageDst.height = warpSize;
        return imageDst;
      };
      CV.getPerspectiveTransform = function(src, size) {
        var rq = CV.square2quad(src);
        rq[0] /= size;
        rq[1] /= size;
        rq[3] /= size;
        rq[4] /= size;
        rq[6] /= size;
        rq[7] /= size;
        return rq;
      };
      CV.square2quad = function(src) {
        var sq = [], px, py, dx1, dx2, dy1, dy2, den;
        px = src[0].x - src[1].x + src[2].x - src[3].x;
        py = src[0].y - src[1].y + src[2].y - src[3].y;
        if (0 === px && 0 === py) {
          sq[0] = src[1].x - src[0].x;
          sq[1] = src[2].x - src[1].x;
          sq[2] = src[0].x;
          sq[3] = src[1].y - src[0].y;
          sq[4] = src[2].y - src[1].y;
          sq[5] = src[0].y;
          sq[6] = 0;
          sq[7] = 0;
          sq[8] = 1;
        } else {
          dx1 = src[1].x - src[2].x;
          dx2 = src[3].x - src[2].x;
          dy1 = src[1].y - src[2].y;
          dy2 = src[3].y - src[2].y;
          den = dx1 * dy2 - dx2 * dy1;
          sq[6] = (px * dy2 - dx2 * py) / den;
          sq[7] = (dx1 * py - px * dy1) / den;
          sq[8] = 1;
          sq[0] = src[1].x - src[0].x + sq[6] * src[1].x;
          sq[1] = src[3].x - src[0].x + sq[7] * src[3].x;
          sq[2] = src[0].x;
          sq[3] = src[1].y - src[0].y + sq[6] * src[1].y;
          sq[4] = src[3].y - src[0].y + sq[7] * src[3].y;
          sq[5] = src[0].y;
        }
        return sq;
      };
      CV.isContourConvex = function(contour) {
        var orientation = 0, convex = true, len = contour.length, i = 0, j = 0, cur_pt, prev_pt, dxdy0, dydx0, dx0, dy0, dx, dy;
        prev_pt = contour[len - 1];
        cur_pt = contour[0];
        dx0 = cur_pt.x - prev_pt.x;
        dy0 = cur_pt.y - prev_pt.y;
        for (; i < len; ++i) {
          if (++j === len) {
            j = 0;
          }
          prev_pt = cur_pt;
          cur_pt = contour[j];
          dx = cur_pt.x - prev_pt.x;
          dy = cur_pt.y - prev_pt.y;
          dxdy0 = dx * dy0;
          dydx0 = dy * dx0;
          orientation |= dydx0 > dxdy0 ? 1 : dydx0 < dxdy0 ? 2 : 3;
          if (3 === orientation) {
            convex = false;
            break;
          }
          dx0 = dx;
          dy0 = dy;
        }
        return convex;
      };
      CV.perimeter = function(poly) {
        var len = poly.length, i = 0, j = len - 1, p = 0, dx, dy;
        for (; i < len; j = i++) {
          dx = poly[i].x - poly[j].x;
          dy = poly[i].y - poly[j].y;
          p += Math.sqrt(dx * dx + dy * dy);
        }
        return p;
      };
      CV.minEdgeLength = function(poly) {
        var len = poly.length, i = 0, j = len - 1, min = Infinity, d, dx, dy;
        for (; i < len; j = i++) {
          dx = poly[i].x - poly[j].x;
          dy = poly[i].y - poly[j].y;
          d = dx * dx + dy * dy;
          if (d < min) {
            min = d;
          }
        }
        return Math.sqrt(min);
      };
      CV.countNonZero = function(imageSrc, square) {
        var src = imageSrc.data, height = square.height, width = square.width, pos = square.x + square.y * imageSrc.width, span = imageSrc.width - width, nz = 0, i, j;
        for (i = 0; i < height; ++i) {
          for (j = 0; j < width; ++j) {
            if (0 !== src[pos++]) {
              ++nz;
            }
          }
          pos += span;
        }
        return nz;
      };
      CV.binaryBorder = function(imageSrc, dst) {
        var src = imageSrc.data, height = imageSrc.height, width = imageSrc.width, posSrc = 0, posDst = 0, i, j;
        for (j = -2; j < width; ++j) {
          dst[posDst++] = 0;
        }
        for (i = 0; i < height; ++i) {
          dst[posDst++] = 0;
          for (j = 0; j < width; ++j) {
            dst[posDst++] = 0 === src[posSrc++] ? 0 : 1;
          }
          dst[posDst++] = 0;
        }
        for (j = -2; j < width; ++j) {
          dst[posDst++] = 0;
        }
        return dst;
      };
    }
  });

  // node_modules/js-aruco2/src/aruco.js
  var require_aruco = __commonJS({
    "node_modules/js-aruco2/src/aruco.js"(exports) {
      var AR2 = {};
      var CV = exports.CV || require_cv().CV;
      exports.AR = AR2;
      AR2.DICTIONARIES = {
        ARUCO: {
          nBits: 25,
          tau: 3,
          codeList: [17318416, 17318423, 17318409, 17318414, 17318640, 17318647, 17318633, 17318638, 17318192, 17318199, 17318185, 17318190, 17318352, 17318359, 17318345, 17318350, 17325584, 17325591, 17325577, 17325582, 17325808, 17325815, 17325801, 17325806, 17325360, 17325367, 17325353, 17325358, 17325520, 17325527, 17325513, 17325518, 17311248, 17311255, 17311241, 17311246, 17311472, 17311479, 17311465, 17311470, 17311024, 17311031, 17311017, 17311022, 17311184, 17311191, 17311177, 17311182, 17316368, 17316375, 17316361, 17316366, 17316592, 17316599, 17316585, 17316590, 17316144, 17316151, 17316137, 17316142, 17316304, 17316311, 17316297, 17316302, 17547792, 17547799, 17547785, 17547790, 17548016, 17548023, 17548009, 17548014, 17547568, 17547575, 17547561, 17547566, 17547728, 17547735, 17547721, 17547726, 17554960, 17554967, 17554953, 17554958, 17555184, 17555191, 17555177, 17555182, 17554736, 17554743, 17554729, 17554734, 17554896, 17554903, 17554889, 17554894, 17540624, 17540631, 17540617, 17540622, 17540848, 17540855, 17540841, 17540846, 17540400, 17540407, 17540393, 17540398, 17540560, 17540567, 17540553, 17540558, 17545744, 17545751, 17545737, 17545742, 17545968, 17545975, 17545961, 17545966, 17545520, 17545527, 17545513, 17545518, 17545680, 17545687, 17545673, 17545678, 17089040, 17089047, 17089033, 17089038, 17089264, 17089271, 17089257, 17089262, 17088816, 17088823, 17088809, 17088814, 17088976, 17088983, 17088969, 17088974, 17096208, 17096215, 17096201, 17096206, 17096432, 17096439, 17096425, 17096430, 17095984, 17095991, 17095977, 17095982, 17096144, 17096151, 17096137, 17096142, 17081872, 17081879, 17081865, 17081870, 17082096, 17082103, 17082089, 17082094, 17081648, 17081655, 17081641, 17081646, 17081808, 17081815, 17081801, 17081806, 17086992, 17086999, 17086985, 17086990, 17087216, 17087223, 17087209, 17087214, 17086768, 17086775, 17086761, 17086766, 17086928, 17086935, 17086921, 17086926, 17252880, 17252887, 17252873, 17252878, 17253104, 17253111, 17253097, 17253102, 17252656, 17252663, 17252649, 17252654, 17252816, 17252823, 17252809, 17252814, 17260048, 17260055, 17260041, 17260046, 17260272, 17260279, 17260265, 17260270, 17259824, 17259831, 17259817, 17259822, 17259984, 17259991, 17259977, 17259982, 17245712, 17245719, 17245705, 17245710, 17245936, 17245943, 17245929, 17245934, 17245488, 17245495, 17245481, 17245486, 17245648, 17245655, 17245641, 17245646, 17250832, 17250839, 17250825, 17250830, 17251056, 17251063, 17251049, 17251054, 17250608, 17250615, 17250601, 17250606, 17250768, 17250775, 17250761, 17250766, 24658448, 24658455, 24658441, 24658446, 24658672, 24658679, 24658665, 24658670, 24658224, 24658231, 24658217, 24658222, 24658384, 24658391, 24658377, 24658382, 24665616, 24665623, 24665609, 24665614, 24665840, 24665847, 24665833, 24665838, 24665392, 24665399, 24665385, 24665390, 24665552, 24665559, 24665545, 24665550, 24651280, 24651287, 24651273, 24651278, 24651504, 24651511, 24651497, 24651502, 24651056, 24651063, 24651049, 24651054, 24651216, 24651223, 24651209, 24651214, 24656400, 24656407, 24656393, 24656398, 24656624, 24656631, 24656617, 24656622, 24656176, 24656183, 24656169, 24656174, 24656336, 24656343, 24656329, 24656334, 24887824, 24887831, 24887817, 24887822, 24888048, 24888055, 24888041, 24888046, 24887600, 24887607, 24887593, 24887598, 24887760, 24887767, 24887753, 24887758, 24894992, 24894999, 24894985, 24894990, 24895216, 24895223, 24895209, 24895214, 24894768, 24894775, 24894761, 24894766, 24894928, 24894935, 24894921, 24894926, 24880656, 24880663, 24880649, 24880654, 24880880, 24880887, 24880873, 24880878, 24880432, 24880439, 24880425, 24880430, 24880592, 24880599, 24880585, 24880590, 24885776, 24885783, 24885769, 24885774, 24886e3, 24886007, 24885993, 24885998, 24885552, 24885559, 24885545, 24885550, 24885712, 24885719, 24885705, 24885710, 24429072, 24429079, 24429065, 24429070, 24429296, 24429303, 24429289, 24429294, 24428848, 24428855, 24428841, 24428846, 24429008, 24429015, 24429001, 24429006, 24436240, 24436247, 24436233, 24436238, 24436464, 24436471, 24436457, 24436462, 24436016, 24436023, 24436009, 24436014, 24436176, 24436183, 24436169, 24436174, 24421904, 24421911, 24421897, 24421902, 24422128, 24422135, 24422121, 24422126, 24421680, 24421687, 24421673, 24421678, 24421840, 24421847, 24421833, 24421838, 24427024, 24427031, 24427017, 24427022, 24427248, 24427255, 24427241, 24427246, 24426800, 24426807, 24426793, 24426798, 24426960, 24426967, 24426953, 24426958, 24592912, 24592919, 24592905, 24592910, 24593136, 24593143, 24593129, 24593134, 24592688, 24592695, 24592681, 24592686, 24592848, 24592855, 24592841, 24592846, 24600080, 24600087, 24600073, 24600078, 24600304, 24600311, 24600297, 24600302, 24599856, 24599863, 24599849, 24599854, 24600016, 24600023, 24600009, 24600014, 24585744, 24585751, 24585737, 24585742, 24585968, 24585975, 24585961, 24585966, 24585520, 24585527, 24585513, 24585518, 24585680, 24585687, 24585673, 24585678, 24590864, 24590871, 24590857, 24590862, 24591088, 24591095, 24591081, 24591086, 24590640, 24590647, 24590633, 24590638, 24590800, 24590807, 24590793, 24590798, 9978384, 9978391, 9978377, 9978382, 9978608, 9978615, 9978601, 9978606, 9978160, 9978167, 9978153, 9978158, 9978320, 9978327, 9978313, 9978318, 9985552, 9985559, 9985545, 9985550, 9985776, 9985783, 9985769, 9985774, 9985328, 9985335, 9985321, 9985326, 9985488, 9985495, 9985481, 9985486, 9971216, 9971223, 9971209, 9971214, 9971440, 9971447, 9971433, 9971438, 9970992, 9970999, 9970985, 9970990, 9971152, 9971159, 9971145, 9971150, 9976336, 9976343, 9976329, 9976334, 9976560, 9976567, 9976553, 9976558, 9976112, 9976119, 9976105, 9976110, 9976272, 9976279, 9976265, 9976270, 10207760, 10207767, 10207753, 10207758, 10207984, 10207991, 10207977, 10207982, 10207536, 10207543, 10207529, 10207534, 10207696, 10207703, 10207689, 10207694, 10214928, 10214935, 10214921, 10214926, 10215152, 10215159, 10215145, 10215150, 10214704, 10214711, 10214697, 10214702, 10214864, 10214871, 10214857, 10214862, 10200592, 10200599, 10200585, 10200590, 10200816, 10200823, 10200809, 10200814, 10200368, 10200375, 10200361, 10200366, 10200528, 10200535, 10200521, 10200526, 10205712, 10205719, 10205705, 10205710, 10205936, 10205943, 10205929, 10205934, 10205488, 10205495, 10205481, 10205486, 10205648, 10205655, 10205641, 10205646, 9749008, 9749015, 9749001, 9749006, 9749232, 9749239, 9749225, 9749230, 9748784, 9748791, 9748777, 9748782, 9748944, 9748951, 9748937, 9748942, 9756176, 9756183, 9756169, 9756174, 9756400, 9756407, 9756393, 9756398, 9755952, 9755959, 9755945, 9755950, 9756112, 9756119, 9756105, 9756110, 9741840, 9741847, 9741833, 9741838, 9742064, 9742071, 9742057, 9742062, 9741616, 9741623, 9741609, 9741614, 9741776, 9741783, 9741769, 9741774, 9746960, 9746967, 9746953, 9746958, 9747184, 9747191, 9747177, 9747182, 9746736, 9746743, 9746729, 9746734, 9746896, 9746903, 9746889, 9746894, 9912848, 9912855, 9912841, 9912846, 9913072, 9913079, 9913065, 9913070, 9912624, 9912631, 9912617, 9912622, 9912784, 9912791, 9912777, 9912782, 9920016, 9920023, 9920009, 9920014, 9920240, 9920247, 9920233, 9920238, 9919792, 9919799, 9919785, 9919790, 9919952, 9919959, 9919945, 9919950, 9905680, 9905687, 9905673, 9905678, 9905904, 9905911, 9905897, 9905902, 9905456, 9905463, 9905449, 9905454, 9905616, 9905623, 9905609, 9905614, 9910800, 9910807, 9910793, 9910798, 9911024, 9911031, 9911017, 9911022, 9910576, 9910583, 9910569, 9910574, 9910736, 9910743, 9910729, 9910734, 15221264, 15221271, 15221257, 15221262, 15221488, 15221495, 15221481, 15221486, 15221040, 15221047, 15221033, 15221038, 15221200, 15221207, 15221193, 15221198, 15228432, 15228439, 15228425, 15228430, 15228656, 15228663, 15228649, 15228654, 15228208, 15228215, 15228201, 15228206, 15228368, 15228375, 15228361, 15228366, 15214096, 15214103, 15214089, 15214094, 15214320, 15214327, 15214313, 15214318, 15213872, 15213879, 15213865, 15213870, 15214032, 15214039, 15214025, 15214030, 15219216, 15219223, 15219209, 15219214, 15219440, 15219447, 15219433, 15219438, 15218992, 15218999, 15218985, 15218990, 15219152, 15219159, 15219145, 15219150, 15450640, 15450647, 15450633, 15450638, 15450864, 15450871, 15450857, 15450862, 15450416, 15450423, 15450409, 15450414, 15450576, 15450583, 15450569, 15450574, 15457808, 15457815, 15457801, 15457806, 15458032, 15458039, 15458025, 15458030, 15457584, 15457591, 15457577, 15457582, 15457744, 15457751, 15457737, 15457742, 15443472, 15443479, 15443465, 15443470, 15443696, 15443703, 15443689, 15443694, 15443248, 15443255, 15443241, 15443246, 15443408, 15443415, 15443401, 15443406, 15448592, 15448599, 15448585, 15448590, 15448816, 15448823, 15448809, 15448814, 15448368, 15448375, 15448361, 15448366, 15448528, 15448535, 15448521, 15448526, 14991888, 14991895, 14991881, 14991886, 14992112, 14992119, 14992105, 14992110, 14991664, 14991671, 14991657, 14991662, 14991824, 14991831, 14991817, 14991822, 14999056, 14999063, 14999049, 14999054, 14999280, 14999287, 14999273, 14999278, 14998832, 14998839, 14998825, 14998830, 14998992, 14998999, 14998985, 14998990, 14984720, 14984727, 14984713, 14984718, 14984944, 14984951, 14984937, 14984942, 14984496, 14984503, 14984489, 14984494, 14984656, 14984663, 14984649, 14984654, 14989840, 14989847, 14989833, 14989838, 14990064, 14990071, 14990057, 14990062, 14989616, 14989623, 14989609, 14989614, 14989776, 14989783, 14989769, 14989774, 15155728, 15155735, 15155721, 15155726, 15155952, 15155959, 15155945, 15155950, 15155504, 15155511, 15155497, 15155502, 15155664, 15155671, 15155657, 15155662, 15162896, 15162903, 15162889, 15162894, 15163120, 15163127, 15163113, 15163118, 15162672, 15162679, 15162665, 15162670, 15162832, 15162839, 15162825, 15162830, 15148560, 15148567, 15148553, 15148558, 15148784, 15148791, 15148777, 15148782, 15148336, 15148343, 15148329, 15148334, 15148496, 15148503, 15148489, 15148494, 15153680, 15153687, 15153673, 15153678, 15153904, 15153911, 15153897, 15153902, 15153456, 15153463, 15153449, 15153454, 15153616, 15153623, 15153609]
        },
        ARUCO_MIP_36h12: {
          nBits: 36,
          tau: 12,
          codeList: [56562524317, 25770931429, 4839161458, 68596624564, 35931143241, 48420814492, 29449387539, 22088012831, 150160643, 38290206414, 63018100589, 7237360708, 48463388455, 12429895739, 32398847912, 10690557310, 36811505649, 20424594438, 51348452625, 59082132829, 4789649285, 6074601013, 60833300223, 17865158156, 38878348407, 9422290067, 52530265596, 1112263881, 11282798128, 31716556182, 55939809049, 65378188640, 53364103696, 16135388261, 10585857635, 18405277539, 58620300626, 16314326873, 45976886702, 36730781048, 49079839777, 48251450950, 9367376904, 46270871306, 45811842918, 20579384461, 24858916784, 45800689157, 1885099856, 46307169374, 30966095476, 37785816804, 61277293828, 48822885856, 10217422095, 64915480245, 43389267094, 6254111746, 8290563862, 37342276841, 28460125290, 3495333372, 6758227551, 7209929928, 55814160128, 56029470330, 36738889758, 18344320185, 58975059075, 44171881969, 49170624125, 3264591167, 65657841412, 41180650537, 42494701445, 36108643611, 34639993860, 28659990498, 26930865685, 15452591512, 7682723690, 52184653157, 35325736853, 15770954845, 14355922747, 3586151781, 12705066820, 36172812353, 26860166751, 55306861815, 4458230846, 52097670290, 14416739556, 18680720626, 63503185964, 21886004944, 12308700311, 12349350212, 17960603545, 41482020135, 38252944768, 36805791540, 10164380688, 9551813940, 38630526064, 39745661296, 34997908492, 4238126902, 28053085457, 30473796616, 4054545961, 43846990872, 20404992582, 8671648998, 46543146295, 35647704329, 17739867588, 36459700136, 32297088841, 21060713596, 51319791578, 58119572901, 9474224e3, 14900282644, 46136470867, 14594576121, 19808283810, 1010425331, 53297363037, 24692637543, 26359373345, 46113281484, 15179644549, 58533795373, 4434812905, 20743912811, 31920827745, 42332552509, 64106723953, 61987860015, 18286833283, 49956032501, 13203889835, 29235312165, 36521555341, 37903965709, 11787234849, 57448344684, 18958239524, 36489129683, 17809534842, 32896732754, 31847577168, 41236569844, 33564302914, 51585414251, 39285898823, 8882101696, 42729360772, 251636777, 33075363724, 27518016937, 55852068415, 7734342848, 40004287547, 66652317552, 15292841334, 14569959493, 55326630930, 32846929320, 5603651436, 25389875160, 48026662697, 918846935, 49642306667, 3924358743, 57089912602, 36525866802, 19258047537, 15798762340, 29623485812, 13931892113, 11469315373, 37306662699, 61910613086, 30606478781, 46814571538, 4917445926, 4439324737, 60918689504, 47457428851, 68021616262, 18332513560, 51148727658, 27928255740, 46173761192, 40760335900, 7855435272, 7001299726, 61833121153, 43896074151, 14605260403, 62541610373, 12393639381, 37350739731, 66194071346, 18666749070, 12382112924, 1680236413, 16493370640, 6059486961, 16751996745, 21543890275, 7001355285, 27046496066, 2804870197, 8337874016, 45455359079, 65272880397, 9060569084, 60159882672, 20975334688, 45716885065, 60604533827, 8739419880, 35574477989, 42573002072, 11905513436, 39802521107, 35050605614, 81139249, 55923865609, 42972972333, 38492698169, 54935698999, 54512761978, 67740646995, 41511353392, 50981879100, 60163858300, 20282826672, 49415583287, 13921455465, 4465851981, 53900345171, 59632123755, 19009048020, 13643781953, 30188444676, 20762705568]
        }
      };
      AR2.Dictionary = function(dicName) {
        this.codes = {};
        this.codeList = [];
        this.tau = 0;
        this._initialize(dicName);
      };
      AR2.Dictionary.prototype._initialize = function(dicName) {
        this.codes = {};
        this.codeList = [];
        this.tau = 0;
        this.nBits = 0;
        this.markSize = 0;
        this.dicName = dicName;
        var dictionary = AR2.DICTIONARIES[dicName];
        if (!dictionary)
          throw 'The dictionary "' + dicName + '" is not recognized.';
        this.nBits = dictionary.nBits;
        this.markSize = Math.sqrt(dictionary.nBits) + 2;
        for (var i = 0; i < dictionary.codeList.length; i++) {
          var code = null;
          if (typeof dictionary.codeList[i] === "number")
            code = this._hex2bin(dictionary.codeList[i], dictionary.nBits);
          if (typeof dictionary.codeList[i] === "string")
            code = this._hex2bin(parseInt(dictionary.codeList[i], 16), dictionary.nBits);
          if (Array.isArray(dictionary.codeList[i]))
            code = this._bytes2bin(dictionary.codeList[i], dictionary.nBits);
          if (code === null)
            throw "Invalid code " + i + " in dictionary " + dicName + ": " + JSON.stringify(dictionary.codeList[i]);
          if (code.length != dictionary.nBits)
            throw "The code " + i + " in dictionary " + dicName + " is not " + dictionary.nBits + " bits long but " + code.length + ": " + code;
          this.codeList.push(code);
          this.codes[code] = {
            id: i
          };
        }
        this.tau = dictionary.tau || this._calculateTau();
      };
      AR2.Dictionary.prototype.find = function(bits) {
        var val = "", i, j;
        for (i = 0; i < bits.length; i++) {
          var bitRow = bits[i];
          for (j = 0; j < bitRow.length; j++) {
            val += bitRow[j];
          }
        }
        var minFound = this.codes[val];
        if (minFound)
          return {
            id: minFound.id,
            distance: 0
          };
        for (i = 0; i < this.codeList.length; i++) {
          var code = this.codeList[i];
          var distance = this._hammingDistance(val, code);
          if (this._hammingDistance(val, code) < this.tau) {
            if (!minFound || minFound.distance > distance) {
              minFound = {
                id: this.codes[code].id,
                distance
              };
            }
          }
        }
        return minFound;
      };
      AR2.Dictionary.prototype._hex2bin = function(hex, nBits) {
        return hex.toString(2).padStart(nBits, "0");
      };
      AR2.Dictionary.prototype._bytes2bin = function(byteList, nBits) {
        var bits = "", byte;
        for (byte of byteList) {
          bits += byte.toString(2).padStart(bits.length + 8 > nBits ? nBits - bits.length : 8, "0");
        }
        return bits;
      };
      AR2.Dictionary.prototype._hammingDistance = function(str1, str2) {
        if (str1.length != str2.length)
          throw "Hamming distance calculation require inputs of the same length";
        var distance = 0, i;
        for (i = 0; i < str1.length; i++)
          if (str1[i] !== str2[i])
            distance += 1;
        return distance;
      };
      AR2.Dictionary.prototype._calculateTau = function() {
        var tau = Number.MAX_VALUE;
        for (var i = 0; i < this.codeList.length; i++)
          for (var j = i + 1; j < this.codeList.length; j++) {
            var distance = this._hammingDistance(this.codeList[i], this.codeList[j]);
            tau = distance < tau ? distance : tau;
          }
        return tau;
      };
      AR2.Dictionary.prototype.generateSVG = function(id) {
        var code = this.codeList[id];
        if (code == null)
          throw 'The id "' + id + '" is not valid for the dictionary "' + this.dicName + '". ID must be between 0 and ' + (this.codeList.length - 1) + " included.";
        var size = this.markSize - 2;
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (size + 4) + " " + (size + 4) + '">';
        svg += '<rect x="0" y="0" width="' + (size + 4) + '" height="' + (size + 4) + '" fill="white"/>';
        svg += '<rect x="1" y="1" width="' + (size + 2) + '" height="' + (size + 2) + '" fill="black"/>';
        for (var y = 0; y < size; y++) {
          for (var x = 0; x < size; x++) {
            if (code[y * size + x] == "1")
              svg += '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="1" height="1" fill="white"/>';
          }
        }
        svg += "</svg>";
        return svg;
      };
      AR2.Marker = function(id, corners, hammingDistance) {
        this.id = id;
        this.corners = corners;
        this.hammingDistance = hammingDistance;
      };
      AR2.Detector = function(config) {
        config = config || {};
        this.grey = new CV.Image();
        this.thres = new CV.Image();
        this.homography = new CV.Image();
        this.binary = [];
        this.contours = [];
        this.polys = [];
        this.candidates = [];
        config.dictionaryName = config.dictionaryName || "ARUCO_MIP_36h12";
        this.dictionary = new AR2.Dictionary(config.dictionaryName);
        this.dictionary.tau = config.maxHammingDistance != null ? config.maxHammingDistance : this.dictionary.tau;
      };
      AR2.Detector.prototype.detectImage = function(width, height, data) {
        return this.detect({
          width,
          height,
          data
        });
      };
      AR2.Detector.prototype.detectStreamInit = function(width, height, callback) {
        this.streamConfig = {};
        this.streamConfig.width = width;
        this.streamConfig.height = height;
        this.streamConfig.imageSize = width * height * 4;
        this.streamConfig.index = 0;
        this.streamConfig.imageData = new Uint8ClampedArray(this.streamConfig.imageSize);
        this.streamConfig.callback = callback || function(image, markerList) {
        };
      };
      AR2.Detector.prototype.detectStream = function(data) {
        for (var i = 0; i < data.length; i++) {
          this.streamConfig.imageData[this.streamConfig.index] = data[i];
          this.streamConfig.index = (this.streamConfig.index + 1) % this.streamConfig.imageSize;
          if (this.streamConfig.index == 0) {
            var image = {
              width: this.streamConfig.width,
              height: this.streamConfig.height,
              data: this.streamConfig.imageData
            };
            var markerList = this.detect(image);
            this.streamConfig.callback(image, markerList);
          }
        }
      };
      AR2.Detector.prototype.detectMJPEGStreamInit = function(width, height, callback, decoderFn) {
        this.mjpeg = {
          decoderFn,
          chunks: [],
          SOI: [255, 216],
          EOI: [255, 217]
        };
        this.detectStreamInit(width, height, callback);
      };
      AR2.Detector.prototype.detectMJPEGStream = function(chunk) {
        var eoiPos = chunk.findIndex(function(element, index, array) {
          return this.mjpeg.EOI[0] == element && array.length > index + 1 && this.mjpeg.EOI[1] == array[index + 1];
        });
        var soiPos = chunk.findIndex(function(element, index, array) {
          return this.mjpeg.SOI[0] == element && array.length > index + 1 && this.mjpeg.SOI[1] == array[index + 1];
        });
        if (eoiPos === -1) {
          this.mjpeg.chunks.push(chunk);
        } else {
          var part1 = chunk.slice(0, eoiPos + 2);
          if (part1.length) {
            this.mjpeg.chunks.push(part1);
          }
          if (this.mjpeg.chunks.length) {
            var jpegImage = this.mjpeg.chunks.flat();
            var rgba = this.mjpeg.decoderFn(jpegImage);
            this.detectStream(rgba);
          }
          this.mjpeg.chunks = [];
        }
        if (soiPos > -1) {
          this.mjpeg.chunks = [];
          this.mjpeg.chunks.push(chunk.slice(soiPos));
        }
      };
      AR2.Detector.prototype.detect = function(image) {
        CV.grayscale(image, this.grey);
        CV.adaptiveThreshold(this.grey, this.thres, 2, 7);
        this.contours = CV.findContours(this.thres, this.binary);
        this.candidates = this.findCandidates(this.contours, image.width * 0.01, 0.05, 10);
        this.candidates = this.clockwiseCorners(this.candidates);
        this.candidates = this.notTooNear(this.candidates, 10);
        return this.findMarkers(this.grey, this.candidates, 49);
      };
      AR2.Detector.prototype.findCandidates = function(contours, minSize, epsilon, minLength) {
        var candidates = [], len = contours.length, contour, poly, i;
        this.polys = [];
        for (i = 0; i < len; ++i) {
          contour = contours[i];
          if (contour.length >= minSize) {
            poly = CV.approxPolyDP(contour, contour.length * epsilon);
            this.polys.push(poly);
            if (4 === poly.length && CV.isContourConvex(poly)) {
              if (CV.minEdgeLength(poly) >= minLength) {
                candidates.push(poly);
              }
            }
          }
        }
        return candidates;
      };
      AR2.Detector.prototype.clockwiseCorners = function(candidates) {
        var len = candidates.length, dx1, dx2, dy1, dy2, swap, i;
        for (i = 0; i < len; ++i) {
          dx1 = candidates[i][1].x - candidates[i][0].x;
          dy1 = candidates[i][1].y - candidates[i][0].y;
          dx2 = candidates[i][2].x - candidates[i][0].x;
          dy2 = candidates[i][2].y - candidates[i][0].y;
          if (dx1 * dy2 - dy1 * dx2 < 0) {
            swap = candidates[i][1];
            candidates[i][1] = candidates[i][3];
            candidates[i][3] = swap;
          }
        }
        return candidates;
      };
      AR2.Detector.prototype.notTooNear = function(candidates, minDist) {
        var notTooNear = [], len = candidates.length, dist, dx, dy, i, j, k;
        for (i = 0; i < len; ++i) {
          for (j = i + 1; j < len; ++j) {
            dist = 0;
            for (k = 0; k < 4; ++k) {
              dx = candidates[i][k].x - candidates[j][k].x;
              dy = candidates[i][k].y - candidates[j][k].y;
              dist += dx * dx + dy * dy;
            }
            if (dist / 4 < minDist * minDist) {
              if (CV.perimeter(candidates[i]) < CV.perimeter(candidates[j])) {
                candidates[i].tooNear = true;
              } else {
                candidates[j].tooNear = true;
              }
            }
          }
        }
        for (i = 0; i < len; ++i) {
          if (!candidates[i].tooNear) {
            notTooNear.push(candidates[i]);
          }
        }
        return notTooNear;
      };
      AR2.Detector.prototype.findMarkers = function(imageSrc, candidates, warpSize) {
        var markers = [], len = candidates.length, candidate, marker, i;
        for (i = 0; i < len; ++i) {
          candidate = candidates[i];
          CV.warp(imageSrc, this.homography, candidate, warpSize);
          CV.threshold(this.homography, this.homography, CV.otsu(this.homography));
          marker = this.getMarker(this.homography, candidate);
          if (marker) {
            markers.push(marker);
          }
        }
        return markers;
      };
      AR2.Detector.prototype.getMarker = function(imageSrc, candidate) {
        var markSize = this.dictionary.markSize;
        var width = imageSrc.width / markSize >>> 0, minZero = width * width >> 1, bits = [], rotations = [], square, inc, i, j;
        for (i = 0; i < markSize; ++i) {
          inc = 0 === i || markSize - 1 === i ? 1 : markSize - 1;
          for (j = 0; j < markSize; j += inc) {
            square = {
              x: j * width,
              y: i * width,
              width,
              height: width
            };
            if (CV.countNonZero(imageSrc, square) > minZero) {
              return null;
            }
          }
        }
        for (i = 0; i < markSize - 2; ++i) {
          bits[i] = [];
          for (j = 0; j < markSize - 2; ++j) {
            square = {
              x: (j + 1) * width,
              y: (i + 1) * width,
              width,
              height: width
            };
            bits[i][j] = CV.countNonZero(imageSrc, square) > minZero ? 1 : 0;
          }
        }
        rotations[0] = bits;
        var foundMin = null;
        var rot = 0;
        for (i = 0; i < 4; i++) {
          var found = this.dictionary.find(rotations[i]);
          if (found && (foundMin === null || found.distance < foundMin.distance)) {
            foundMin = found;
            rot = i;
            if (foundMin.distance === 0)
              break;
          }
          rotations[i + 1] = this.rotate(rotations[i]);
        }
        if (foundMin)
          return new AR2.Marker(foundMin.id, this.rotate2(candidate, 4 - rot), foundMin.distance);
        return null;
      };
      AR2.Detector.prototype.rotate = function(src) {
        var dst = [], len = src.length, i, j;
        for (i = 0; i < len; ++i) {
          dst[i] = [];
          for (j = 0; j < src[i].length; ++j) {
            dst[i][j] = src[src[i].length - j - 1][i];
          }
        }
        return dst;
      };
      AR2.Detector.prototype.rotate2 = function(src, rotation) {
        var dst = [], len = src.length, i;
        for (i = 0; i < len; ++i) {
          dst[i] = src[(rotation + i) % len];
        }
        return dst;
      };
    }
  });

  // node_modules/js-aruco2/src/dictionaries/apriltag_36h11.js
  var require_apriltag_36h11 = __commonJS({
    "node_modules/js-aruco2/src/dictionaries/apriltag_36h11.js"(exports) {
      var AR2 = exports.AR || require_aruco().AR;
      AR2.DICTIONARIES["APRILTAG_36h11"] = {
        nBits: 36,
        tau: 11,
        codeList: [57401312644, 58383764297, 59366215950, 61331119256, 63296022562, 65260925868, 1453707397, 4401062356, 9313320621, 10295772274, 14225578886, 17172933845, 18155385498, 19137837151, 21102740457, 22085192110, 24050095416, 27979902028, 28962353681, 33874611946, 34857063599, 35839515252, 37804418558, 42716676823, 43699128476, 46646483435, 47628935088, 49593838394, 56470999965, 57453451618, 61383258230, 12312814554, 18207524472, 23119782737, 27049589349, 28032041002, 29014492655, 29996944308, 37856557532, 42768815797, 46698622409, 50628429021, 56523138939, 58488042245, 61435397204, 67330107122, 6470243610, 10400050222, 12364953528, 17277211793, 32013986588, 35943793200, 37908696506, 42820954771, 52645471301, 55592826260, 5539930931, 13399544155, 29118770603, 31083673909, 36978383827, 37960835480, 38943287133, 44837997051, 46802900357, 49750255316, 49802394290, 57662007514, 5644208879, 20380983674, 21363435327, 27258145245, 44942274999, 63608856406, 7661251159, 14538412730, 22398025954, 25345380913, 32222542484, 62678543727, 24415068234, 31292229805, 63713134354, 25449658861, 33309272085, 51975853492, 62782821675, 15677281305, 45150830895, 20641678544, 21624130197, 36360904992, 45202969869, 62887099623, 6939494376, 9886849335, 29535882395, 41325302231, 13868794921, 19763504839, 21728408145, 27623118063, 40447128526, 41429580179, 46341838444, 52236548362, 37551912541, 59165848907, 6165598619, 20902373414, 57253084575, 60200439534, 68060052758, 31761480571, 58287675202, 54410007564, 30883306866, 46602533314, 47584984967, 22197658911, 6530571437, 32126453389, 39986066613, 2705042773, 26283882445, 42985560546, 8651891665, 33213182990, 40194622509, 17650373464, 38281858177, 3948189296, 42315942737, 58035169185, 59278315708, 20032388562, 25979237454, 20188805484, 1730779973, 49870910970, 28309113578, 26500627194, 13780894679, 50131605840, 44445451818, 24848557732, 10216060885, 11198512538, 38707158822, 46827466916, 16423604647, 35142325028, 4738462759, 7685817718, 44036528879, 50965829424, 3860289054, 40419556111, 27908379492, 26047754134, 47870246396, 1851435627, 49061253945, 52991060557, 35515486699, 18865947572, 2424964341, 34176251081, 46948122570, 25386325178, 56981194996, 10962384227, 1294284619, 11744468837, 40496261644, 20177610775, 2084558082, 62118386863, 6275059564, 6483615460, 26445482364, 30792400768, 10265194003, 67247389877, 33896172649, 27175428e3, 31209512560, 2770553597, 31261651534, 5770047530, 35147508025, 34582168164, 11524718232, 47414367480, 48657514003, 33146843451, 7759517395, 6107447933, 63976006365, 8445512910, 42005286034, 61045029112, 25059290769, 19425275721, 61983530644, 47768145589, 2635697378, 57452622903, 426476908, 64598668197, 5034090182, 26499798479, 46461665383, 55355869234, 28733585508, 20525377172, 21568156652, 57413855779, 42937775854, 42372435993, 7429477130, 53151831761, 40588516168, 7758688680, 23530054102, 67070760678, 35335851644, 38291395456, 47089510212, 36334681003, 58574285057, 11468744687, 56806742938, 37061620783, 25645362618, 66801048240, 52176740246, 1871338900, 61251927578, 49262140699, 32516512477, 24376820821, 12820523440, 62889796475, 47455831456, 7205063239, 994513621, 65114565936, 38031220297, 2731477469, 3052500166, 61554915139, 49877962104, 19915778186, 10664790370, 49501794577, 65229209878, 34937814410, 40536068190, 22234459601, 23718917432, 50966040131, 22968759519, 30756850207, 27164443998, 56862927190, 32987631380, 12207918598, 13250698078, 67971534508, 64927261739, 23046813478, 38409255961, 41120482609, 26540124736, 39328373931, 28389555385, 44951194270, 10312880398, 7269436344, 26385884955, 7603830891, 13026284187, 287168110, 41017553087, 37477285852, 30789296615, 42641221419, 40481134067, 26682860804, 29169153850, 43057504496, 62181313245, 35001878511, 45660618625, 41403777604, 349364074, 3056756151, 12617571955, 40776452486, 9809427497, 67469430033, 2980570329, 20394987645, 22789545878, 20423908486, 55193244006, 19750456106, 22551760137, 37417379439, 53715317598, 36236737884, 55335980074, 7166619232, 34436131349, 59054435641, 23216096652, 11658970556, 8716798594, 46620484266, 49698860873, 22006225252, 28218123296, 66097242409, 15500567922, 58566012020, 8807086684, 63977790318, 67517228838, 47985845576, 54401945234, 46860348851, 31330294737, 5229400751, 22001772673, 57565735938, 27180428516, 66912503845, 62329976841, 31850757465, 66468859060, 40113801627, 33117332828, 55946843302, 55945185872, 10674046871, 50568550834, 54780613019, 63208262956, 2466049242, 37009313441, 10043308596, 49011025447, 8311738452, 36030289058, 63790612644, 15550557981, 55068585413, 12244663330, 4862489725, 15001188525, 4730330358, 11970498313, 57179553760, 4492348023, 22505689327, 38860120742, 33989326453, 40698258385, 10721466601, 63077396057, 33462149821, 5520533750, 38960072634, 48247552136, 16819675941, 19470574762, 42975405753, 55088236134, 17182598141, 60599348316, 15542987630, 59699951138, 62673024488, 33398507628, 67990904945, 38582571288, 17369270711, 47111198426, 30300382497, 12713282963, 16989100245, 2618857401, 2037870252, 2226129687, 15726205198, 10944266389, 15523478533, 32807393912, 50322268718, 41475554668, 28089982957, 44557302587, 3281607545, 56188592113, 38250931033, 55092859057, 49186125715, 23534902339, 63390962295, 32306807219, 31575218266, 44208089961, 43362882375, 58820037795, 36371709477, 13411500472, 5204752972, 1977137594, 32984502953, 45158110801, 34100715445, 3503256489, 47326218638, 66132095224, 27344434842, 12073010867, 5581905445, 65632631643, 3961973387, 18449683548, 47559721156, 40164498818, 53549298266, 19497407586, 35325378674, 63495144910, 50306667721, 61648327423, 14377029940, 35793001718, 27741435618, 4664673183, 2223538542, 45887401030, 66699434191, 37512143607, 4327400291, 28201882487, 65965472985, 55470468086, 40081549062, 11906812512, 62042355015, 18346608169, 64036138305, 56632642930, 32443178963, 34915890934, 31223083687, 52865856710, 14625332685, 52020874438, 45086377277, 42231824779, 22378717616, 45075690142, 17761205065, 39357851814, 19571339212, 45509720380, 25425990526, 8187447223, 14083479811, 12599191336, 23931047094, 285981281, 8050083055, 18375482651, 68398671257, 39470446339, 34483786205, 14293264032, 11840597452, 52028357079, 18655102270, 57562297664, 18391098962, 55789070408, 39479755059, 16921383918, 37747421050, 45531438728, 3925520940, 21060187387, 63584486024, 46118859216, 52663060332, 34045177504, 61677388483, 57364197806, 10846878694, 5910056340, 25517457550, 46772013866, 42778087689, 37271836375, 13995057252, 12865051990, 51177733636, 1258462956, 29509907509, 14789960060, 22956996066, 12577438562, 2245444882, 57657560591, 11674975337, 44721593371, 64519763166, 20659025261, 23393601505, 30854914782, 7763994121, 19414656060, 9969487209, 14430208209, 44249069735, 3675975698, 61768025949, 1576026001, 40716361915, 13646331887, 48923374530, 18691574214, 28489821665, 23576061426, 24337422446, 3431308682, 61182758056, 22793281966, 18363218694, 31430488766, 15057209589, 16683733900, 45770064437, 59920337435, 4087591922, 48519091831, 46742923501, 34864967069, 43127841100, 38367565737, 19126814041, 62462892087, 46281919037, 42639532513, 25462922955, 1933639297, 21709440703, 21298892938, 54525655228, 17219513647, 15427824620, 22529935601, 33667726627, 39637835710, 37112719582, 12858744915, 45967164474, 5206104837, 19250736854, 5074169601, 22279632263, 15591759320, 17157469540, 63031446439, 2267780344, 58667694498, 41516404011, 8377134390, 6616417823, 11867490755, 13765362826, 34128921134, 9757026555, 62339828595]
      };
    }
  });

  // src/aruco-lib.browser.js
  var { AR } = require_aruco();
  require_apriltag_36h11();

  // src/detector.js
  var DICT = "APRILTAG_36h11";
  var MAX_ID = 9;
  function createDetector() {
    const det = new AR.Detector({ dictionaryName: DICT, maxHammingDistance: 1 });
    return {
      detect(image) {
        return det.detect(image).filter((m) => m.id >= 0 && m.id <= MAX_ID).map((m) => ({ id: m.id, corners: m.corners.map((c) => ({ x: c.x, y: c.y })) }));
      }
    };
  }

  // src/hit.js
  function cropRect(videoW, videoH, fraction) {
    const side = Math.round(Math.min(videoW, videoH) * fraction);
    return { x: Math.round((videoW - side) / 2), y: Math.round((videoH - side) / 2), w: side, h: side };
  }
  function inside(p, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if (a.y > p.y !== b.y > p.y && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
  }
  function segDist(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)) : 0;
    return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
  }
  function missDistance(center, corners) {
    if (inside(center, corners)) return 0;
    let d = Infinity;
    for (let i = 0; i < corners.length; i++) d = Math.min(d, segDist(center, corners[i], corners[(i + 1) % corners.length]));
    return d;
  }
  function pickTarget(markers, center, tolerancePx) {
    let best = null;
    for (const m of markers) {
      const missPx = missDistance(center, m.corners);
      if (missPx <= tolerancePx && (!best || missPx < best.missPx)) best = { id: m.id, corners: m.corners, missPx };
    }
    return best;
  }
  var teamOf = (id) => id <= 4 ? "A" : "B";

  // src/badges.js
  var DICT2 = new AR.Dictionary("APRILTAG_36h11");
  var MARGIN_MODULES = 3;
  var BAND_CM = 3.5;
  var TEAM_COLOR = { A: "#1E6BFF", B: "#FF7A00" };
  var r = (n) => Math.round(n * 1e3) / 1e3;
  var badgeTotalCm = (sizeCm) => r(sizeCm * (1 + 2 * MARGIN_MODULES / DICT2.markSize));
  function badgeSVG(id, sizeCm) {
    if (!Number.isInteger(id) || id < 0 || id > 9) throw new Error(`ID ${id} inv\xE1lido (0\u20139)`);
    const m = sizeCm / DICT2.markSize, W = badgeTotalCm(sizeCm), H = r(W + BAND_CM), o = MARGIN_MODULES * m;
    const inner = DICT2.markSize - 2, code = DICT2.codeList[id];
    let bits = "";
    for (let y = 0; y < inner; y++) for (let x = 0; x < inner; x++)
      if (code[y * inner + x] === "1") bits += `<rect x="${r(o + (x + 1) * m)}" y="${r(o + (y + 1) * m)}" width="${r(m)}" height="${r(m)}" fill="#fff"/>`;
    const color = TEAM_COLOR[teamOf(id)];
    return `<svg xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" width="${W}cm" height="${H}cm" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/><rect x="${r(o)}" y="${r(o)}" width="${sizeCm}" height="${sizeCm}" fill="#000"/>${bits}<rect x="0" y="${W}" width="${W}" height="${BAND_CM}" fill="${color}"/><text x="${r(W / 2)}" y="${r(W + BAND_CM * 0.7)}" font-family="Arial, sans-serif" font-weight="700" font-size="2" fill="#fff" text-anchor="middle">JOGADOR ${id}</text></svg>`;
  }

  // src/distance.js
  function tagSidePx(corners) {
    let s = 0;
    for (let i = 0; i < corners.length; i++) {
      const a = corners[i], b = corners[(i + 1) % corners.length];
      s += Math.hypot(b.x - a.x, b.y - a.y);
    }
    return s / corners.length;
  }
  var calibrateFocal = (sidePx, tagSizeM, distM) => sidePx * distM / tagSizeM;
  function estimateDistance(sidePx, tagSizeM, focalPx) {
    if (!focalPx || !(sidePx > 0)) return null;
    return Math.round(focalPx * tagSizeM / sidePx * 10) / 10;
  }

  // src/log.js
  var COLS = ["ts", "device", "expectedId", "detectedId", "outcome", "realDistM", "light", "angle", "tagSizeCm", "fraction", "upscale", "estDistM", "sidePx"];
  var cell = (v) => {
    if (v == null) return "";
    const t = String(v);
    return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
  };
  var ORDER = { sol: 0, sombra: 1, frente: 0, "45": 1 };
  function outcome(s) {
    if (s.detectedId == null) return "nao_detectou";
    return s.detectedId === s.expectedId ? "acerto" : "jogador_errado";
  }
  function createLog(saved = []) {
    const shots = [...saved];
    return {
      shots,
      add(shot) {
        shots.push(shot);
      },
      toCSV() {
        const rows = shots.map((s) => COLS.map((c) => cell(c === "outcome" ? outcome(s) : s[c])).join(","));
        return [COLS.join(","), ...rows].join("\n") + "\n";
      },
      summary() {
        const groups = /* @__PURE__ */ new Map();
        for (const s of shots) {
          const key = [s.tagSizeCm, s.realDistM, s.light, s.angle, s.fraction, s.upscale].join("|");
          if (!groups.has(key)) groups.set(key, { realDistM: s.realDistM, light: s.light, angle: s.angle, tagSizeCm: s.tagSizeCm, fraction: s.fraction, upscale: s.upscale, total: 0, acerto: 0, jogador_errado: 0, nao_detectou: 0, taxa: 0 });
          const g = groups.get(key);
          g.total++;
          g[outcome(s)]++;
          g.taxa = g.acerto / g.total;
        }
        return [...groups.values()].sort((a, b) => a.tagSizeCm - b.tagSizeCm || a.realDistM - b.realDistM || ORDER[a.light] - ORDER[b.light] || ORDER[a.angle] - ORDER[b.angle] || a.fraction - b.fraction || a.upscale - b.upscale);
      }
    };
  }
  function csvFileName(device, date) {
    const name = (device || "celular").normalize("NFD").replace(/[^\w]+/g, "-").replace(/^-+|-+$/g, "") || "celular";
    return `fase0-${name}-${date.toISOString().slice(0, 16).replace(/[:T]/g, "-")}.csv`;
  }

  // src/status.js
  function createStatus(render, later = (fn) => setTimeout(fn, 1500)) {
    let fixed = ["", ""], n = 0;
    return {
      sticky(text, cls) {
        fixed = [text, cls];
        render(text, cls);
      },
      flash(text, cls) {
        const k = ++n;
        render(text, cls);
        later(() => {
          if (k === n) render(...fixed);
        });
      }
    };
  }

  // src/app.js
  var $ = (s) => document.querySelector(s);
  var LS = { shots: "f0.shots", cfg: "f0.cfg", focal: "f0.focal" };
  var load = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch {
      return d;
    }
  };
  var save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  function renderBadgesPage() {
    const sel = $("#tam"), out = $("#crachas");
    const draw = () => {
      const size = Number(sel.value), W = badgeTotalCm(size);
      $("#info").textContent = `Quadrado preto: ${size} cm \xB7 crach\xE1 inteiro: ${W} \xD7 ${(W + 3.5).toFixed(2)} cm \xB7 imprimir em tamanho real (100%)`;
      const st = document.getElementById("pagesize") || document.head.appendChild(Object.assign(document.createElement("style"), { id: "pagesize" }));
      st.textContent = `@page { size: ${Math.ceil(W + 2)}cm ${Math.ceil(W + 3.5 + 2)}cm; margin: 1cm }`;
      out.innerHTML = Array.from({ length: 10 }, (_, id) => `<div class="pg">${badgeSVG(id, size)}</div>`).join("");
    };
    sel.onchange = draw;
    draw();
  }
  function renderShooter() {
    const video = $("#video"), overlay = $("#overlay"), octx = overlay.getContext("2d");
    const work = document.createElement("canvas"), wctx = work.getContext("2d", { willReadFrequently: true });
    const detector = createDetector();
    const log = createLog(load(LS.shots, []));
    const cfg = Object.assign({ expectedId: 0, realDistM: 10, light: "sol", angle: "frente", tagSizeCm: 15, device: "", fraction: 0.5, upscale: 1 }, load(LS.cfg, {}));
    const focal = load(LS.focal, {});
    for (const [id, key, num] of [["#expectedId", "expectedId", 1], ["#realDistM", "realDistM", 1], ["#light", "light", 0], ["#angle", "angle", 0], ["#tagSizeCm", "tagSizeCm", 1], ["#device", "device", 0], ["#fraction", "fraction", 1], ["#upscale", "upscale", 1]]) {
      const el = $(id);
      el.value = cfg[key];
      el.oninput = () => {
        cfg[key] = num ? Number(el.value) : el.value;
        save(LS.cfg, cfg);
        if (key === "fraction") $("#fractionVal").textContent = el.value;
      };
    }
    $("#fractionVal").textContent = cfg.fraction;
    const banner = createStatus((txt, cls) => {
      const b = $("#banner");
      b.textContent = txt;
      b.className = cls;
    });
    const flash = (txt, cls) => banner.flash(txt, cls);
    const status = (txt, cls) => banner.sticky(txt, cls);
    function grab() {
      const vw = video.videoWidth, vh = video.videoHeight;
      if (!vw) return null;
      const c = cropRect(vw, vh, cfg.fraction), k = cfg.upscale;
      work.width = c.w * k;
      work.height = c.h * k;
      wctx.drawImage(video, c.x, c.y, c.w, c.h, 0, 0, c.w * k, c.h * k);
      const img = wctx.getImageData(0, 0, work.width, work.height);
      const markers = detector.detect(img).map((m) => ({ id: m.id, corners: m.corners.map((p) => ({ x: p.x / k + c.x, y: p.y / k + c.y })) }));
      return { markers, crop: c, vw, vh };
    }
    function drawOverlay(res) {
      const r2 = overlay.getBoundingClientRect();
      overlay.width = r2.width * devicePixelRatio;
      overlay.height = r2.height * devicePixelRatio;
      octx.clearRect(0, 0, overlay.width, overlay.height);
      if (!res) return;
      const s = Math.max(overlay.width / res.vw, overlay.height / res.vh), ox = (overlay.width - res.vw * s) / 2, oy = (overlay.height - res.vh * s) / 2;
      const P = (p) => [p.x * s + ox, p.y * s + oy];
      octx.lineWidth = 2 * devicePixelRatio;
      octx.strokeStyle = "rgba(255,255,255,.6)";
      octx.strokeRect(res.crop.x * s + ox, res.crop.y * s + oy, res.crop.w * s, res.crop.h * s);
      for (const m of res.markers) {
        octx.strokeStyle = TEAM_COLOR[teamOf(m.id)];
        octx.lineWidth = 4 * devicePixelRatio;
        octx.beginPath();
        m.corners.forEach((p, i) => octx[i ? "lineTo" : "moveTo"](...P(p)));
        octx.closePath();
        octx.stroke();
        octx.fillStyle = "#fff";
        octx.font = `${16 * devicePixelRatio}px sans-serif`;
        octx.fillText(m.id, ...P(m.corners[0]));
      }
    }
    let busy = false;
    setInterval(() => {
      if (busy || document.hidden) return;
      busy = true;
      try {
        drawOverlay(grab());
      } finally {
        busy = false;
      }
    }, 200);
    $("#shoot").onclick = () => {
      const res = grab();
      if (!res) return flash("C\xE2mera ainda n\xE3o abriu", "err");
      const center = { x: res.vw / 2, y: res.vh / 2 };
      const hit = pickTarget(res.markers, center, res.crop.w * 0.04);
      const sidePx = hit ? tagSidePx(hit.corners) : null;
      const estDistM = hit ? estimateDistance(sidePx, cfg.tagSizeCm / 100, focal[cfg.tagSizeCm] ?? null) : null;
      const shot = {
        ts: Date.now(),
        device: cfg.device,
        expectedId: cfg.expectedId,
        detectedId: hit ? hit.id : null,
        realDistM: cfg.realDistM,
        light: cfg.light,
        angle: cfg.angle,
        tagSizeCm: cfg.tagSizeCm,
        fraction: cfg.fraction,
        upscale: cfg.upscale,
        estDistM,
        sidePx: sidePx && Math.round(sidePx * 10) / 10
      };
      log.add(shot);
      save(LS.shots, log.shots);
      renderSummary();
      navigator.vibrate?.(80);
      const dist = hit ? estDistM == null ? "calibre a 2 m" : `${estDistM.toFixed(1).replace(".", ",")} m` : "";
      if (!hit) flash("ERROU", "err");
      else if (hit.id === cfg.expectedId) flash(`ACERTOU JOGADOR ${hit.id} \u2014 ${dist}`, "ok");
      else flash(`JOGADOR ERRADO (${hit.id}) \u2014 ${dist}`, "warn");
    };
    $("#calib").onclick = () => {
      const res = grab();
      const hit = res && pickTarget(res.markers, { x: res.vw / 2, y: res.vh / 2 }, res.crop.w * 0.04);
      if (!hit) return flash("Mire no crach\xE1 a 2 m exatos e tente de novo", "err");
      focal[cfg.tagSizeCm] = calibrateFocal(tagSidePx(hit.corners), cfg.tagSizeCm / 100, 2);
      save(LS.focal, focal);
      flash(`Calibrado (crach\xE1 ${cfg.tagSizeCm} cm)`, "ok");
    };
    function renderSummary() {
      const rows = log.summary();
      $("#total").textContent = log.shots.length;
      $("#resumo tbody").innerHTML = rows.map((r2) => `<tr class="${r2.taxa >= 0.95 ? "bom" : ""}"><td>${r2.tagSizeCm}</td><td>${r2.realDistM}</td><td>${r2.light}</td><td>${r2.angle}</td><td>${r2.fraction}${r2.upscale > 1 ? " \xD72" : ""}</td><td>${r2.total}</td><td>${r2.acerto}</td><td>${r2.jogador_errado}</td><td>${r2.nao_detectou}</td><td>${Math.round(r2.taxa * 100)}%</td></tr>`).join("");
    }
    renderSummary();
    $("#export").onclick = async () => {
      const name = csvFileName(cfg.device, /* @__PURE__ */ new Date());
      const file = new File([log.toCSV()], name, { type: "text/csv" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: name });
          return;
        } catch (e) {
          if (e.name === "AbortError") return;
        }
      }
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: name });
      a.click();
    };
    $("#reset").onclick = () => {
      $("#confirmReset").hidden = false;
    };
    $("#resetNo").onclick = () => {
      $("#confirmReset").hidden = true;
    };
    $("#resetYes").onclick = () => {
      log.shots.length = 0;
      save(LS.shots, []);
      renderSummary();
      $("#confirmReset").hidden = true;
    };
    $("#toggleCfg").onclick = () => {
      $("#painel").hidden = !$("#painel").hidden;
    };
    (async () => {
      if (!window.isSecureContext) return status("Abra pelo link https", "err");
      if (!navigator.mediaDevices?.getUserMedia) return status("Este navegador n\xE3o abre a c\xE2mera", "err");
      try {
        video.srcObject = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } } });
        await video.play();
      } catch (err) {
        status(err.name === "NotAllowedError" ? "Permita a c\xE2mera nas configura\xE7\xF5es do navegador" : `Erro na c\xE2mera: ${err.name}`, "err");
      }
    })();
  }
  window.renderBadgesPage = renderBadgesPage;
  if (document.getElementById("video")) renderShooter();
})();
