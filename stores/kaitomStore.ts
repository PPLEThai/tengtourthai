import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { KaitomItem } from '@/types/kaitom';

// บันทึกการเข้าพื้นที่ที่ไม่เป็นส่วนตัว เดือนละไฟล์ Airflow (publish_field_reports_for_ttt) เขียนทุกชั่วโมง
const FIELD_REPORTS_BASE = 'https://storage.googleapis.com/mp-assistant-bot/reports/somtourthai/field-reports';

export const useKaitomStore = defineStore('kaitom', () => {
    const kaitomData = ref<KaitomItem[]>([]);
    const isLoading = ref(false);
    const error = ref<string | null>(null);

    const fetchKaitomDataByMonth = async (month: string) => {
        // ถ้ากำลังโหลดข้อมูลอยู่ ไม่ต้องเรียก API ซ้ำ
        if (isLoading.value) return;
        
        try {
            isLoading.value = true;
            const [year, monthStr] = month.split('-');
            const response = await fetch(`${FIELD_REPORTS_BASE}/${year}-${monthStr.padStart(2, '0')}.json`);

            // เดือนที่ไม่มีบันทึกจะไม่มีไฟล์ (GCS ตอบ 404 หรือ 403)
            if (response.status === 403 || response.status === 404) {
                kaitomData.value = [];
                return;
            }
            if (!response.ok) {
                throw new Error('Failed to fetch data');
            }
            const data = await response.json();
            kaitomData.value = data.data;
        } catch (e) {
            console.error('Error fetching kaitom data:', e);
            error.value = e instanceof Error ? e.message : 'เกิดข้อผิดพลาดในการโหลดข้อมูล';
        } finally {
            isLoading.value = false;
        }
    };

    // เรียกข้อมูลเดือนปัจจุบันเมื่อเริ่มต้น (เรียกครั้งเดียวตอนสร้าง store)
    const currentDate = new Date();
    const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
    fetchKaitomDataByMonth(currentMonth);

    return {
        kaitomData,
        isLoading,
        error,
        fetchKaitomDataByMonth
    };
}); 