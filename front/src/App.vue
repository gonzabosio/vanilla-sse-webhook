<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue"

const userId = "123"
const messages = ref([])
let eventSrc = null

onMounted(() => {
  eventSrc = new EventSource(`http://localhost:3001/sse/${userId}`)

  eventSrc.addEventListener("connected", (e) => {
    console.log(e.data)
  })

  // POST http://.../notify/:user_id
  eventSrc.addEventListener("message", (e) => {
    const payload = JSON.parse(e.data)
    messages.value.push(payload.message)
    //   console.log('close sse conn')
    //   eventSrc.close()
  })

  eventSrc.onerror = (err) => {
    console.error("SSE error:", err)
  }
})

onBeforeUnmount(() => {
  if (eventSrc) eventSrc.close()
})
</script>

<template>
  <h1>Listening to server sent events...</h1>
  <div>
    <h2>Notifications</h2>
    <ul>
      <li v-for="(msg, i) in messages" :key="i">
        {{ msg }}
      </li>
    </ul>
  </div>
</template>

<style scoped></style>
