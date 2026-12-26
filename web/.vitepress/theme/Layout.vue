<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useData, useRoute } from "vitepress";
import DefaultTheme from "vitepress/theme";
import { ensureCourseLoaded, extractCourseSlug, plainText, stripBase, toggleTopicStar } from "./store";

const { Layout } = DefaultTheme;
const { isDark, site } = useData();
const route = useRoute();

interface OutlineHeading {
  id: string;
  text: string;
}

interface OutlineGroup extends OutlineHeading {
  children: OutlineHeading[];
  collapsed: boolean;
}

const groups = ref<OutlineGroup[]>([]);
const customOutline = ref<OutlineGroup[] | null>(null);
const headings = computed(() => groups.value.flatMap((group) => [group, ...group.children]));
const activeId = ref("");
const outlineTarget = ref<HTMLElement | null>(null);
const outlineRow = computed(() => outlineTarget.value?.querySelector(":scope > .item"));
const outlineExpanded = ref(true);

function normPath(raw: string): string {
  const clean = raw.split("#")[0].split("?")[0];
  const rel = stripBase(clean, site.value.base)
    .replace(/\/index\.html$/, "/")
    .replace(/\.html$/, "")
    .replace(/\/+$/, "");
  return rel || "/";
}

function findActiveSidebarItem(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const cur = normPath(route.path);
  const links = document.querySelectorAll<HTMLAnchorElement>(
    ".VPSidebar .VPSidebarItem.is-link > .item > a.link"
  );
  for (const a of links) {
    const href = a.getAttribute("href") || "";
    if (normPath(href) === cur) {
      return a.closest(".VPSidebarItem") as HTMLElement | null;
    }
  }
  return document.querySelector<HTMLElement>(".VPSidebar .VPSidebarItem.is-link.is-active");
}

function scrollTargetIntoView(target: HTMLElement) {
  const row = (target.querySelector(":scope > .item") as HTMLElement | null) || target;
  row.scrollIntoView({ block: "nearest" });
}

function attachOutline() {
  const target = findActiveSidebarItem();
  outlineTarget.value = target;
  if (target) {
    nextTick(() => scrollTargetIntoView(target));
  } else if (typeof requestAnimationFrame !== "undefined") {
    requestAnimationFrame(() => {
      if (!outlineTarget.value) {
        const retry = findActiveSidebarItem();
        if (retry) {
          outlineTarget.value = retry;
          nextTick(() => scrollTargetIntoView(retry));
        }
      }
    });
  }
}

function currentSlug(): string {
  return extractCourseSlug(route.path, site.value.base);
}

function collectLead(h2: HTMLElement): string {
  const el = h2.nextElementSibling;
  if (!el || el.tagName === "H2") return "";
  return plainText(el.textContent).slice(0, 140);
}

function triggerSearch() {
  if (typeof window === "undefined") return;
  const btn = document.querySelector(".VPNavBarSearch button, #local-search button, .DocSearch-Button") as HTMLButtonElement | null;
  if (btn) {
    btn.click();
    return;
  }
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
}

function toggleTheme() {
  isDark.value = !isDark.value;
}

function scrollToHeading(id: string) {
  const target = document.getElementById(id);
  if (!target) {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("sg-outline-jump", { detail: { id } }));
      activeId.value = id;
      if (window.innerWidth < 960) {
        (document.querySelector(".VPBackdrop") as HTMLElement | null)?.click();
      }
    }
    return;
  }
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 24);
  window.scrollTo({ top, behavior: "smooth" });
  activeId.value = id;
  if (typeof history !== "undefined") history.replaceState(null, "", `#${id}`);
  if (typeof window !== "undefined" && window.innerWidth < 960) {
    (document.querySelector(".VPBackdrop") as HTMLElement | null)?.click();
  }
}

function headingLabel(el: HTMLElement): string {
  return Array.from(el.childNodes)
    .filter((n) => n.nodeType === Node.TEXT_NODE || (n instanceof HTMLElement && !n.classList.contains("header-anchor") && !n.classList.contains("sg-topic-acts")))
    .map((n) => n.textContent || "")
    .join("")
    .trim();
}

function scanOutline() {
  if (typeof document === "undefined") return;
  if (customOutline.value) {
    groups.value = customOutline.value;
    updateActiveHeading();
    return;
  }
  const doc = document.querySelector(".vp-doc");
  if (!doc) {
    groups.value = [];
    return;
  }
  const list: OutlineGroup[] = [];
  let parent: OutlineGroup | undefined;
  doc.querySelectorAll("h2[id], h3[id]").forEach((node) => {
    const el = node as HTMLElement;
    // 跳过刷题卡片内部标题
    if (el.closest(".sg-q, .sg-sec-prac")) return;
    const text = headingLabel(el);
    if (!text) return;
    const heading = { id: el.id, text };
    if (el.tagName === "H3" && parent) {
      parent.children.push(heading);
    } else {
      const group = { ...heading, children: [], collapsed: false };
      list.push(group);
      if (el.tagName === "H2") parent = group;
    }
  });
  groups.value = list;
  updateActiveHeading();
}

function updateActiveHeading() {
  if (typeof document === "undefined" || !headings.value.length) return;
  let firstVisible = "";
  let cur = "";
  for (const h of headings.value) {
    const el = document.getElementById(h.id);
    if (!el) continue;
    if (!firstVisible) firstVisible = h.id;
    if (el.getBoundingClientRect().top <= 110) cur = h.id;
  }
  if (cur || firstVisible) activeId.value = cur || firstVisible;
}

async function enhancePage() {
  if (typeof window === "undefined") return;
  await nextTick();
  scanOutline();
  attachOutline();

  const slug = currentSlug();
  const relPath = stripBase(route.path, site.value.base);
  if (!slug || relPath.endsWith("/practice") || relPath === "/" || relPath === `/${slug}/` || relPath === `/${slug}`) return;

  const bundle = await ensureCourseLoaded(slug, site.value.base);
  await nextTick();

  const doc = document.querySelector(".vp-doc");
  if (!doc) return;
  const pageTitle = document.querySelector(".vp-doc h1")?.textContent?.trim() || "";

  doc.querySelectorAll("h2[id], h3[id]").forEach((node) => {
    const h2 = node as HTMLElement;
    const tid = `${relPath}#${h2.id}`;
    if (h2.tagName === "H3" && !bundle.state.practice.topicStars[tid]) return;
    if (h2.closest(".sg-q, .sg-sec-prac") || h2.querySelector(".sg-topic-acts")) return;
    h2.classList.add("sg-topic-h2");

    const titleText = headingLabel(h2);

    const acts = document.createElement("span");
    acts.className = "sg-topic-acts";

    const starBtn = document.createElement("button");
    starBtn.type = "button";
    starBtn.className = "sg-pill";

    const syncStar = () => {
      const on = !!bundle.state.practice.topicStars[tid];
      starBtn.classList.toggle("star-on", on);
      starBtn.textContent = on ? "⭐ 已星标" : "☆ 星标";
    };
    syncStar();

    starBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleTopicStar(bundle, {
        id: tid,
        path: relPath,
        lec: pageTitle,
        title: titleText,
        lead: collectLead(h2),
      });
      syncStar();
    });

    acts.appendChild(starBtn);
    h2.appendChild(acts);
  });
}

let scrollTick = false;
function onScroll() {
  if (scrollTick) return;
  scrollTick = true;
  requestAnimationFrame(() => {
    scrollTick = false;
    updateActiveHeading();
  });
}

function onOutlineRefresh() {
  nextTick(() => {
    scanOutline();
    attachOutline();
  });
}

function onOutlineOverride(e: Event) {
  const incoming = (e as CustomEvent).detail as { id: string; text: string; children: OutlineHeading[] }[] | null;
  if (!incoming || !incoming.length) {
    customOutline.value = null;
    nextTick(() => {
      scanOutline();
      attachOutline();
    });
    return;
  }
  const prevCollapsed = new Map(groups.value.map((g) => [g.id, g.collapsed]));
  const nextGroups: OutlineGroup[] = incoming.map((g) => ({
    id: g.id,
    text: g.text,
    children: g.children || [],
    collapsed: prevCollapsed.get(g.id) ?? false,
  }));
  customOutline.value = nextGroups;
  groups.value = nextGroups;
  nextTick(() => {
    attachOutline();
    updateActiveHeading();
  });
}

onMounted(() => {
  enhancePage();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("sg-outline-refresh", onOutlineRefresh);
  window.addEventListener("sg-outline-override", onOutlineOverride);
});

onBeforeUnmount(() => {
  outlineTarget.value = null;
  customOutline.value = null;
  if (typeof window !== "undefined") {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("sg-outline-refresh", onOutlineRefresh);
    window.removeEventListener("sg-outline-override", onOutlineOverride);
  }
});

watch(
  () => route.path,
  () => {
    outlineTarget.value = null;
    customOutline.value = null;
    groups.value = [];
    outlineExpanded.value = true;
    nextTick(enhancePage);
  }
);
</script>

<template>
  <svg width="0" height="0" style="position: absolute" aria-hidden="true">
    <defs>
      <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="var(--vp-c-brand-1)" />
      </marker>
    </defs>
  </svg>

  <Layout>
    <!-- 左侧栏顶部：站点名 + 主题切换 + 本地搜索 -->
    <template #sidebar-nav-before>
      <div class="sg-side-tools">
        <div class="sg-side-brand">
          <span class="sg-side-title">课程复习站</span>
          <button
            type="button"
            class="sg-icon-btn"
            :title="isDark ? '切换到浅色模式' : '切换到深色模式'"
            :aria-label="isDark ? '切换到浅色模式' : '切换到深色模式'"
            @click="toggleTheme"
          >
            {{ isDark ? "☀ 浅色" : "☾ 深色" }}
          </button>
        </div>
        <button type="button" class="sg-side-search" @click="triggerSearch">
          <span>🔍 搜索知识点</span>
          <kbd>Ctrl K</kbd>
        </button>
      </div>
    </template>

    <!-- 左侧栏底部不单独堆叠目录；本页目录通过下方 Teleport 直接展开到当前激活页面项的下一级缩进 -->
  </Layout>

  <Teleport v-if="outlineRow && groups.length" :to="outlineRow">
    <button
      type="button"
      class="sg-outline-toggle"
      aria-label="本页目录"
      :aria-expanded="outlineExpanded"
      @click.stop="outlineExpanded = !outlineExpanded"
    >
      <span class="vpi-chevron-right" aria-hidden="true" />
    </button>
  </Teleport>
  <Teleport v-if="outlineTarget && groups.length" :to="outlineTarget">
    <ul v-show="outlineExpanded" class="sg-nested-outline vp-raw" aria-label="本页目录">
      <li v-for="group in groups" :key="group.id">
        <div class="sg-outline-row">
          <a
            :href="`#${group.id}`"
            :class="{ active: activeId === group.id }"
            @click.prevent="scrollToHeading(group.id)"
          >
            {{ group.text }}
          </a>
          <button
            v-if="group.children.length"
            type="button"
            class="sg-outline-toggle"
            :aria-label="group.text"
            :aria-expanded="!group.collapsed"
            @click.stop="group.collapsed = !group.collapsed"
          >
            <span class="vpi-chevron-right" aria-hidden="true" />
          </button>
        </div>
        <ul v-if="group.children.length" v-show="!group.collapsed">
          <li v-for="h in group.children" :key="h.id" class="sub">
            <a
              :href="`#${h.id}`"
              :class="{ active: activeId === h.id }"
              @click.prevent="scrollToHeading(h.id)"
            >
              {{ h.text }}
            </a>
          </li>
        </ul>
      </li>
    </ul>
  </Teleport>
</template>
