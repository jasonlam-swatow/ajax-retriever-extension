<template>
  <div>
    <h1>Content Script UI Playground</h1>
    <!-- <BatchExport />
    <SingleExport /> -->
    <Table>
      <TableCaption>已选 {{ kols.length }} 个 KOLs。</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>昵称</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow
          v-for="kol in kols"
          :key="kol.userId"
        >
          <TableCell>{{ kol.userId }}</TableCell>
          <TableCell>{{ kol.name }}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const PAGE_TYPE = ref<string>('')
const { pathname } = window.location
if (pathname.endsWith('/pre-trade/note/kol') || pathname.endsWith('/pre-trade/live/kol')) {
  PAGE_TYPE.value = 'list'
} else if (pathname.includes('/pre-trade/blogger-detail') || pathname.includes('/pre-trade/live-blogger-detail')) {
  PAGE_TYPE.value = 'detail'
}

const kols = ref<Record<string, string | number>[]>([])

onMounted(() => {
  window.addEventListener('message', (event) => {
    if (event.data?.type.endsWith( '_FOR_IFRAME')) {
      console.log('Extension: Received API Response', event.data.body)
      kols.value = event.data.body
    }
  })
})
</script>
