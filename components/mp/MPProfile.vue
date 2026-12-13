<template>
  <div class="flex flex-col items-center">
    <!-- <div v-if="mp.img" class="relative">
      <img :src="getImageUrl(mp.img)"
        class="w-48 h-48 md:w-56 md:h-56 rounded-xl object-cover border-4 border-[#001a2c]"
        @error="handleImageError" />
    </div> -->
    <div class="relative">
      <img :src="mpThumbnailUrl(mp.img)"
        class="w-48 h-80 md:w-56 md:h-80 object-cover"
        @error="handleImageError" />
    </div>
    <h2 class="text-xl md:text-2xl font-bold mt-4 text-[#0A2940] text-center">{{ mp.fullname }}</h2>
    <div class="text-[#FF6A13] font-semibold mt-1 text-center text-sm md:text-base">{{ mp.status }}</div>
  </div>
  
  <!-- ประเด็นที่ผลักดัน -->
  <div v-if="mp.topics && mp.topics.length > 0">
    <h3 class="font-bold text-[#0A2940] mb-2 text-base md:text-lg">ประเด็นที่ผลักดันปัจจุบัน</h3>
    <div class="grid grid-cols-2 gap-2">
      <div v-for="topic in mp.topics" :key="topic" class="flex items-center gap-2">
        <span class="text-[#0A2940] text-xs md:text-sm">• {{ topic }}</span>
      </div>
    </div>
  </div>
  
  <!-- ประวัติ สส. -->
  <div>
    <h3 class="font-bold text-[#0A2940] mb-2 text-base md:text-lg">การศึกษา</h3>
    <div class="text-[#0A2940] text-md md:text-sm">
      <ul class="list-disc list-inside space-y-1">
        <li v-for="(item, index) in mp.edu?.split('\n').filter(item => item.trim())" :key="index">
          {{ item.trim() }}
        </li>
      </ul>
    </div>
  </div>
  
  <!-- การทำงาน -->
  <div>
    <h3 class="font-bold text-[#0A2940] mb-2 text-base md:text-lg">การทำงาน</h3>
    <div class="text-[#0A2940] text-md md:text-sm">
      <ul class="list-disc list-inside space-y-1">
        <li v-for="(item, index) in mp.work?.split('\n').filter(item => item.trim())" :key="index">
          {{ item.trim() }}
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MPItem } from '@/composables/useMPData'
import { mpProfileImageUrl as getImageUrl, mpThumbnailUrl } from '@/utils/imgproxyUrl'

interface Props {
  mp: MPItem
}

const props = defineProps<Props>()

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement;
  // target.src = '/images/news-placeholder.jpg';
};

</script> 