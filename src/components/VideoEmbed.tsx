import { useState } from 'react'
import type { Photo as PhotoT, Project } from '#/content/site'
import { Photo } from '#/components/Photo'

/** Click-to-load: no player and no video bytes until the visitor asks for them. */
export function VideoEmbed({ video, poster, title }: { video: NonNullable<Project['video']>; poster: PhotoT; title: string }) {
  const [playing, setPlaying] = useState(false)

  // Facebook refuses to embed these films, so the poster links out instead.
  if (video.provider === 'facebook') {
    return (
      <div className="video">
        <a className="video__play" href={video.href} target="_blank" rel="noreferrer">
          <Photo photo={poster} slot="video-poster" sizes="(min-width: 60rem) 1312px, 100vw" />
          <span className="video__label">Watch on Facebook</span>
        </a>
      </div>
    )
  }

  const src =
    video.provider === 'file'
      ? video.src
      : video.provider === 'youtube'
        ? `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`
        : `https://player.vimeo.com/video/${video.id}?autoplay=1&dnt=1`

  const portrait = video.provider === 'file' && video.height > video.width

  return (
    <div className={portrait ? 'video video--portrait' : 'video'}>
      {playing && video.provider === 'file' ? (
        <video src={src} title={title} controls autoPlay playsInline />
      ) : playing ? (
        <iframe src={src} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
      ) : (
        <button type="button" className="video__play" onClick={() => setPlaying(true)}>
          <Photo photo={poster} slot="video-poster" sizes="(min-width: 60rem) 1312px, 100vw" />
          <span className="video__label">Play the film</span>
        </button>
      )}
    </div>
  )
}
