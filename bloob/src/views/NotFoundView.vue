<template>
  <div class="not-found">
    <h1>404</h1>
    <p>Page not found</p>
    <p></p>
    <img src="/img/blob_sob.png" alt="Crying bloob">
  </div>
</template>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  min-height: 100vh;
  padding: 24px;
  box-sizing: border-box;
  gap: 8px;
  color: white;
  background: #243245;
  font-family: 'Pixelify Sans', sans-serif;
}
.not-found h1 { margin: 0; font-size: clamp(64px, 14vw, 128px); color: #4ecdc4; line-height: 1; }
.not-found p { margin: 0; font-size: clamp(20px, 3vw, 24px); }
.not-found a { margin-top: 16px; color: #4ecdc4; font-size: 20px; }
.not-found img { max-width: min(320px, 70vw); height: auto; margin-top: 12px; }
</style>