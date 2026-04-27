/**
 * 智慧班级抽奖系统 - 抽奖记录 API
 * 
 * 基于 EdgeOne Pages Edge Functions + KV Storage 实现
 * 
 * 接口说明：
 *   GET    /api/records          - 获取所有记录（支持 ?activity=xxx 按活动筛选）
 *   POST   /api/records          - 新增一条抽奖记录
 *   DELETE /api/records          - 清空所有记录
 *   OPTIONS /api/records         - CORS 预检请求
 * 
 * 数据结构：
 *   Key:   record_{timestamp}_{randomId}
 *   Value: JSON { id, name, time, activity }
 * 
 * KV Storage 绑定：
 *   变量名：LOTTERY_KV（需在 EdgeOne Pages 控制台绑定）
 */

// ===== 通用响应工具 =====
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

// ===== KV 可用性检查 =====
function getKV(context) {
  const kv = context.env.LOTTERY_KV;
  if (!kv) {
    return null;
  }
  return kv;
}

// ===== GET: 获取记录 =====
export async function onRequestGet(context) {
  const kv = getKV(context);
  if (!kv) {
    return jsonResponse({ 
      error: 'KV 存储未绑定', 
      message: '请在 EdgeOne Pages 控制台绑定 LOTTERY_KV 命名空间' 
    }, 500);
  }

  try {
    // 遍历所有 record_ 前缀的 key
    const records = [];
    let cursor;
    let complete = false;

    while (!complete) {
      const listOptions = { prefix: 'record_', limit: 256 };
      if (cursor) listOptions.cursor = cursor;

      const result = await kv.list(listOptions);
      
      // 批量获取每个 key 的值
      for (const item of result.keys) {
        const value = await kv.get(item.key, { type: 'json' });
        if (value) {
          records.push(value);
        }
      }

      complete = result.complete;
      cursor = result.cursor;
    }

    // 按时间倒序排列（最新的在前）
    records.sort((a, b) => new Date(b.time) - new Date(a.time));

    // 从 URL 参数获取活动筛选
    const url = new URL(context.request.url);
    const activityFilter = url.searchParams.get('activity');

    let filtered = records;
    if (activityFilter) {
      filtered = records.filter(r => r.activity === activityFilter);
    }

    // 提取所有不重复的活动名称
    const activities = [...new Set(records.map(r => r.activity).filter(Boolean))];

    return jsonResponse({
      success: true,
      total: filtered.length,
      records: filtered,
      activities: activities
    });
  } catch (err) {
    console.error('GET /api/records error:', err);
    return jsonResponse({ 
      error: '获取记录失败', 
      message: err.message 
    }, 500);
  }
}

// ===== POST: 新增记录 =====
export async function onRequestPost(context) {
  const kv = getKV(context);
  if (!kv) {
    return jsonResponse({ 
      error: 'KV 存储未绑定', 
      message: '请在 EdgeOne Pages 控制台绑定 LOTTERY_KV 命名空间' 
    }, 500);
  }

  try {
    const body = await context.request.json();
    const { name, time, activity } = body;

    // 输入验证
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return jsonResponse({ 
        error: '参数错误', 
        message: 'name 字段不能为空' 
      }, 400);
    }

    if (name.length > 50) {
      return jsonResponse({ 
        error: '参数错误', 
        message: 'name 字段最长50个字符' 
      }, 400);
    }

    if (activity && activity.length > 100) {
      return jsonResponse({ 
        error: '参数错误', 
        message: 'activity 字段最长100个字符' 
      }, 400);
    }

    // 生成唯一 key：record_{timestamp}_{randomId}
    // KV key 仅支持数字、字母、下划线
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 8);
    const key = `record_${timestamp}_${randomId}`;

    const record = {
      id: key,
      name: name.trim(),
      time: time || new Date().toISOString(),
      activity: (activity || '默认活动').trim()
    };

    await kv.put(key, JSON.stringify(record));

    return jsonResponse({
      success: true,
      message: '记录已保存',
      record: record
    }, 201);
  } catch (err) {
    // JSON 解析失败
    if (err instanceof SyntaxError) {
      return jsonResponse({ 
        error: '请求格式错误', 
        message: '请发送有效的 JSON 数据' 
      }, 400);
    }
    console.error('POST /api/records error:', err);
    return jsonResponse({ 
      error: '保存记录失败', 
      message: err.message 
    }, 500);
  }
}

// ===== DELETE: 清空记录 =====
export async function onRequestDelete(context) {
  const kv = getKV(context);
  if (!kv) {
    return jsonResponse({ 
      error: 'KV 存储未绑定', 
      message: '请在 EdgeOne Pages 控制台绑定 LOTTERY_KV 命名空间' 
    }, 500);
  }

  try {
    let cursor;
    let complete = false;
    let deletedCount = 0;

    while (!complete) {
      const listOptions = { prefix: 'record_', limit: 256 };
      if (cursor) listOptions.cursor = cursor;

      const result = await kv.list(listOptions);

      for (const item of result.keys) {
        await kv.delete(item.key);
        deletedCount++;
      }

      complete = result.complete;
      cursor = result.cursor;
    }

    return jsonResponse({
      success: true,
      message: `已删除 ${deletedCount} 条记录`,
      deletedCount
    });
  } catch (err) {
    console.error('DELETE /api/records error:', err);
    return jsonResponse({ 
      error: '删除记录失败', 
      message: err.message 
    }, 500);
  }
}

// ===== OPTIONS: CORS 预检 =====
export function onRequestOptions() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    },
  });
}
