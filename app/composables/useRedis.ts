import type { Publish, Suscribe } from 'types/RedisPubSub'

export default () => {
  return {
    publishToChannel,
    suscribeToChannel,
  }
}

async function suscribeToChannel(publish: Publish): Promise<Suscribe> {
  return {} as Suscribe
}

function publishToChannel(publish: Publish) {}
