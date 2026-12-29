"""Build the offline Windows x64 package with GCC and GNU binutils on x86-64 Linux."""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
import re, os

os.chdir(Path(__file__).resolve().parent)
def inline(m):
    return '<script>'+Path(m[1]).read_text()+'</script>'
html=re.sub(r'<script src="([^"]+)"></script>',inline,Path('index.html').read_text())
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+Path('style.css').read_text()+'</style>')
imports={
    'KERNEL32':['GetFileAttributesW','GetEnvironmentVariableW','CreateDirectoryW','CreateFileW','WriteFile','CloseHandle','ExitProcess'],
    'USER32':['MessageBoxW'],'SHELL32':['ShellExecuteW','SHGetFolderPathW'],'SHLWAPI':['UrlCreateFromPathW']
}
# The PE linker provides a terminating null descriptor after .idata$2.
asm=['.section .rdata,"a"', '.global page, pageEnd','page: .incbin "page.html"','pageEnd:']
for lib,functions in imports.items():
    asm.extend(['.section .idata$2,"aw"',f'.long lookup{lib}-0x400000,0,0,dll{lib}-0x400000,iat{lib}-0x400000',
                '.section .idata$6,"aw"',f'dll{lib}: .asciz "{lib}.dll"'])
    for f in functions:
        asm.extend(['.balign 2',f'name{f}: .short 0',f'.asciz "{f}"'])
    for section,label in [(4,'lookup'),(5,'iat')]:
        asm.extend([f'.section .idata${section},"aw"','.balign 8',label+lib+':'])
        for f in functions:
            if section==5:asm.extend(['.global '+f,f+':'])
            asm.append(f'.long name{f}-0x400000,0')
        asm.append('.quad 0')
with TemporaryDirectory(dir='.') as tmp:
    folder=Path(tmp).resolve()
    (folder/'page.html').write_text(html)
    (folder/'assets.s').write_text('\n'.join(asm)+'\n')
    def build(*args):
        run(args,cwd=folder,check=True)
    build('gcc','-Os','-fpie','-fno-ident','-mabi=ms','-mno-red-zone','-fshort-wchar',
          '-ffreestanding','-fno-stack-protector','-fno-asynchronous-unwind-tables',
          '-Wall','-Werror','-c','../windows.c')
    build('as','assets.s','-o','assets.o')
    build('ld','-mi386pep','--image-base','0x400000','--subsystem','windows','-e','start',
          '--no-insert-timestamp','-s','windows.o','assets.o','-o','../Artysta.exe')
    assert html.encode() in Path('Artysta.exe').read_bytes()
