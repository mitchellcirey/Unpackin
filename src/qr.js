import qrCode from 'qrcode-generator'

// The blank four-module border keeps room art clear of the scanner.
export function qrMatrix(url){
  const code=qrCode(0,'M')
  code.addData(url)
  code.make()
  const n=code.getModuleCount()
  return Array.from({length:n+8},(_,y)=>Array.from({length:n+8},(_,x)=>
    y>=4&&x>=4&&y<n+4&&x<n+4&&code.isDark(y-4,x-4)))
}
