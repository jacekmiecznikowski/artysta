// Windows x64 GUI entry point. Linked without a C runtime.
typedef unsigned short W;
typedef unsigned int DWORD;
typedef void *HANDLE;
extern DWORD (*GetEnvironmentVariableW)(const W*, W*, DWORD);
extern DWORD (*GetFileAttributesW)(const W*);
extern int (*CreateDirectoryW)(const W*,void*);
extern HANDLE (*CreateFileW)(const W*,DWORD,DWORD,void*,DWORD,DWORD,HANDLE);
extern int (*WriteFile)(HANDLE,const void*,DWORD,DWORD*,void*);
extern int (*CloseHandle)(HANDLE);
extern int (*MessageBoxW)(HANDLE,const W*,const W*,DWORD);
extern int (*SHGetFolderPathW)(HANDLE,int,HANDLE,DWORD,W*);
extern long long (*ShellExecuteW)(HANDLE,const W*,const W*,const W*,const W*,int);
extern int (*UrlCreateFromPathW)(const W*,W*,DWORD*,DWORD);
extern void (*ExitProcess)(DWORD);
extern const char page[],pageEnd[];

static W path[1024],args[4096]=L"--app=";
static void fail(const W *text){
    MessageBoxW(0,text,L"Artysta",16);
    ExitProcess(1);
}
static void append(W *p,const W *s){
    while(*p)p++;
    while((*p++=*s++)){}
}
static int openWindow(int folder, const W *suffix){
    if(SHGetFolderPathW(0,folder,0,0,path)!=0)return 0;
    append(path,suffix);
    return GetFileAttributesW(path)!=0xffffffff && ShellExecuteW(0,L"open",path,args,0,1)>32;
}
void start(void){
    DWORD n=GetEnvironmentVariableW(L"LOCALAPPDATA",path,1024);
    if(!n||n>950)fail(L"Brak dostępu do katalogu danych aplikacji.");
    append(path,L"\\Artysta");
    CreateDirectoryW(path,0);
    append(path,L"\\pracownia.html");
    HANDLE f=CreateFileW(path,0x40000000,1,0,2,128,0);
    DWORD written=0,size=(DWORD)(pageEnd-page);
    if(f==(HANDLE)-1)fail(L"Nie można utworzyć pliku pracowni.");
    int ok=WriteFile(f,page,size,&written,0);
    CloseHandle(f);
    if(!ok||written!=size)fail(L"Nie można zapisać pracowni.");
    DWORD capacity=4080;
    if(UrlCreateFromPathW(path,args+6,&capacity,0)<0)fail(L"Niepoprawna ścieżka do pracowni.");
    append(args,L" --window-size=1280,900");
    // Program Files (x86), Program Files and per-user installations.
    const W *edge=L"\\Microsoft\\Edge\\Application\\msedge.exe";
    const W *chrome=L"\\Google\\Chrome\\Application\\chrome.exe";
    if(!openWindow(42,edge) && !openWindow(38,edge) && !openWindow(28,edge) &&
       !openWindow(38,chrome) && !openWindow(42,chrome) && !openWindow(28,chrome))
        fail(L"Do wyświetlenia pracowni potrzebny jest Microsoft Edge lub Google Chrome.");
    ExitProcess(0);
}
