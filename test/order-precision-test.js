/**
 * 订单号精度测试文件
 * 用于验证大整数订单号的处理是否正确
 */

// 模拟测试数据
const testOrderId = '17544044102275137';
const testOrderIdNumber = 17544044102275137;

console.log('=== 订单号精度测试 ===');
console.log(`原始订单号字符串: ${testOrderId}`);
console.log(`原始订单号数字: ${testOrderIdNumber}`);
console.log(`数字转字符串: ${testOrderIdNumber.toString()}`);
console.log(`JavaScript最大安全整数: ${Number.MAX_SAFE_INTEGER}`);
console.log(`测试订单号是否超过安全整数: ${testOrderIdNumber > Number.MAX_SAFE_INTEGER}`);

// 模拟JSON解析过程
const jsonString = `{"orderId": ${testOrderId}, "paymentStatus": 1}`;
console.log(`JSON字符串: ${jsonString}`);

try {
  const parsed = JSON.parse(jsonString);
  console.log(`JSON解析后的orderId: ${parsed.orderId}`);
  console.log(`解析后orderId类型: ${typeof parsed.orderId}`);
  console.log(`解析后orderId是否正确: ${parsed.orderId.toString() === testOrderId}`);
} catch (e) {
  console.error('JSON解析失败:', e);
}

// 测试修复后的处理逻辑
function processLargeIntegers(obj) {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => processLargeIntegers(item));
  }
  
  if (typeof obj === 'object') {
    const processed = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const value = obj[key];
        
        // 特别处理 participantId 和 orderId 字段
        if ((key === 'participantId' || key === 'orderId') && typeof value === 'number') {
          if (value > Number.MAX_SAFE_INTEGER || value < Number.MIN_SAFE_INTEGER) {
            console.warn(`检测到大整数 ${key}: ${value}，转换为字符串以避免精度丢失`);
            processed[key] = value.toString();
          } else {
            processed[key] = value.toString(); // 统一转换为字符串
          }
        } else if (typeof value === 'object') {
          processed[key] = processLargeIntegers(value);
        } else {
          processed[key] = value;
        }
      }
    }
    return processed;
  }
  
  return obj;
}

// 测试修复后的JSON处理
const fixedJsonString = jsonString.replace(/"orderId"\s*:\s*(\d+)/g, (match, number) => {
  console.log(`发现 orderId: ${number}, 长度: ${number.length}`);
  if (number.length >= 16) {
    console.warn(`检测到大整数 orderId: ${number}，转换为字符串以避免精度丢失`);
    return `"orderId":"${number}"`;
  }
  return match;
});

console.log(`修复后的JSON字符串: ${fixedJsonString}`);

try {
  const fixedParsed = JSON.parse(fixedJsonString);
  console.log(`修复后解析的orderId: ${fixedParsed.orderId}`);
  console.log(`修复后orderId类型: ${typeof fixedParsed.orderId}`);
  console.log(`修复后orderId是否正确: ${fixedParsed.orderId === testOrderId}`);
} catch (e) {
  console.error('修复后JSON解析失败:', e);
}

console.log('=== 测试完成 ===');