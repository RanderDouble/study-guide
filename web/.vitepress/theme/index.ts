import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import Layout from "./Layout.vue";
import MermaidBlock from "./MermaidBlock.vue";
import MarkmapBlock from "./MarkmapBlock.vue";
import Walkthrough from "./Walkthrough.vue";
import SectionPractice from "./SectionPractice.vue";
import PracticeCenter from "./PracticeCenter.vue";
import "./custom.css";

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component("MermaidBlock", MermaidBlock);
    app.component("MarkmapBlock", MarkmapBlock);
    app.component("Walkthrough", Walkthrough);
    app.component("SectionPractice", SectionPractice);
    app.component("PracticeCenter", PracticeCenter);
  },
} satisfies Theme;
