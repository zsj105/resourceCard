<template>
  <div class="page-container">
    <div class="header-card glass-morphism">
      <div class="title">资金池变动流水</div>
      <div class="search-row">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="-"
          start-placeholder="开始"
          end-placeholder="结束"
          size="small"
          class="date-picker"
          @change="fetchRecords"
        />
      </div>
    </div>
    
    <div v-loading="loading" class="record-list">
      <div v-for="(group, date) in groupedRecords" :key="date" class="date-group">
        <div class="group-title">{{ date }}</div>
        <div v-for="item in group" :key="item.id" class="record-card">
          <div class="card-main">
            <div class="type-badge" :class="getTypeClass(item.change_type)">
              {{ getTypeText(item.change_type) }}
            </div>
            <div class="info">
              <div class="dept">{{ item.dept_name }}</div>
              <div class="remark">{{ item.remark || '系统自动记录' }}</div>
            </div>
          </div>
          <div class="card-side">
            <div class="amount" :class="item.change_amount > 0 ? 'plus' : 'minus'">
              {{ item.change_amount > 0 ? '+' : '' }}{{ item.change_amount }}
            </div>
            <div class="time">{{ formatTime(item.create_time) }}</div>
          </div>
        </div>
      </div>
      <el-empty v-if="!loading && records.length === 0" description="暂无流水明细" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import request from '@/utils/request'

const loading = ref(false)
const records = ref([])
const dateRange = ref([])

const fetchRecords = async () => {
  loading.value = true
  try {
    const res = await request.get('/ResourceCard/records')
    records.value = res.data || []
  } finally {
    loading.value = false
  }
}

const groupedRecords = computed(() => {
  const groups = {}
  records.value.forEach(r => {
    const date = r.create_time.split('T')[0]
    if (!groups[date]) groups[date] = []
    groups[date].push(r)
  })
  return groups
})

const getTypeClass = (t) => {
  const map = { 1: 'bg-green', 2: 'bg-blue', 3: 'bg-orange', 4: 'bg-red' }
  return map[t] || 'bg-gray'
}

const getTypeText = (t) => {
  const map = { 1: '发放', 2: '消耗', 3: '罚扣', 4: '退回' }
  return map[t] || '变动'
}

const formatTime = (d) => d ? d.split('T')[1].substring(0, 5) : ''

onMounted(fetchRecords)
</script>

<style scoped>
.page-container { padding: 16px; background: #f8fafc; min-height: 100vh; }

.glass-morphism {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e2e8f0;
}

.header-card {
  padding: 16px;
  border-radius: 16px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.header-card .title { font-size: 18px; font-weight: 800; color: #1e293b; }

.date-group { margin-bottom: 24px; }
.group-title { font-size: 12px; font-weight: 700; color: #94a3b8; margin-bottom: 12px; padding-left: 8px; }

.record-card {
  background: white;
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 1px 3px rgba(0,0,0,0.02);
}

.card-main { display: flex; align-items: center; gap: 12px; }
.type-badge {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 800;
  color: white;
}
.bg-green { background: #22c55e; }
.bg-blue { background: #3b82f6; }
.bg-orange { background: #f59e0b; }
.bg-red { background: #ef4444; }
.bg-gray { background: #94a3b8; }

.info { display: flex; flex-direction: column; gap: 2px; }
.dept { font-size: 14px; font-weight: 700; color: #334155; }
.remark { font-size: 11px; color: #94a3b8; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.card-side { text-align: right; }
.amount { font-size: 18px; font-weight: 800; }
.amount.plus { color: #22c55e; }
.amount.minus { color: #1e293b; }
.time { font-size: 10px; color: #cbd5e1; }
</style>
