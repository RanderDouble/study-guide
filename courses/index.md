---
title: 课程复习站
---

<script setup>
import { onMounted } from "vue";
import { useRouter, withBase } from "vitepress";
const router = useRouter();
onMounted(() => router.go(withBase("/os-lab-exam/")));
</script>

正在进入课程页面，若未自动跳转请点击左侧目录或 [操作系统上机考冲刺](./os-lab-exam/)。
