<script setup lang="ts">
const currentYear = new Date().getFullYear();
</script>

<template>
  <footer class="footer footer-center p-10 bg-base-200 text-base-content">
    <nav class="grid grid-flow-col gap-4">
      <a class="link link-hover">About us</a>
      <a class="link link-hover">Contact</a>
      <a class="link link-hover">Terms of Service</a>
      <a class="link link-hover">Privacy Policy</a>
    </nav>
    <aside>
      <p>Copyright © {{ currentYear }} - Carpenters Ranking. All rights reserved.</p>
    </aside>
  </footer>
</template>
