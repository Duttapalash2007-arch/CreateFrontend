import Button from '../common/Button'

export default function DownloadButton({ reportId, format = 'pdf' }) {
  const handleDownload = async () => {
    try {
      const response = await fetch(`/api/reports/${reportId}/download?format=${format}`)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `report-${reportId}.${format}`
      link.click()
    } catch (error) {
      console.error('Download failed:', error)
    }
  }

  return (
    <Button onClick={handleDownload}>
      Download {format.toUpperCase()}
    </Button>
  )
}
