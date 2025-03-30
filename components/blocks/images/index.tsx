import { getGoodImagePages } from '@/services/backend'
import ImageList from '@/components/blocks/images/ImageList'
import ImageCard from './homepage/ImageCard'

export default async function ImageGallery() {
  const imagePages = await getGoodImagePages(60)

  return (
    <section>
      <div className="mx-auto w-full max-w-7xl px-4 py-2 md:px-10 md:py-8 lg:py-8">
        <ImageList
          CardComponent={ImageCard}
          pages={imagePages}
          columns={3}
          className="flex flex-col items-center md:items-stretch"
        />
      </div>
    </section>
  )
}
