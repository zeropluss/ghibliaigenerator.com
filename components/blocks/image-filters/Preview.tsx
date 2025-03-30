import ReactCompareImage from 'react-compare-image'

export default function Preview() {
  return (
    <div className="relative rounded-lg overflow-hidden bg-gray-100 w-full">
      <div className="relative h-full">
        <ReactCompareImage
          leftImage="/imgs/comparison/2a.jpg"
          rightImage="/imgs/comparison/2b.jpg"
          leftImageLabel="Before"
          rightImageLabel="After"
          aspectRatio="taller"
        />
      </div>
    </div>
  )
} 