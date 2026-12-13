; Local QA only. Release builds use the signed electron-builder NSIS target.
Unicode True
!include "MUI2.nsh"
!include "x64.nsh"
!include "WinVer.nsh"
!ifndef BUILD_PAYLOAD
 !error "Set BUILD_PAYLOAD to the unpacked x64 test build"
!endif
!ifndef SETUP_FILE
 !error "Set SETUP_FILE to the absolute output path"
!endif
Name "Sanctuary Motion TEST"
OutFile "${SETUP_FILE}"
InstallDir "$LOCALAPPDATA\Programs\Sanctuary Motion Test"
RequestExecutionLevel user
SetCompressor /SOLID zlib
CRCCheck force
VIProductVersion "1.1.0.0"
VIAddVersionKey "ProductName" "Sanctuary Motion TEST"
VIAddVersionKey "FileDescription" "Sanctuary Motion unsigned Windows test installer"
VIAddVersionKey "ProductVersion" "1.1.0"
VIAddVersionKey "FileVersion" "1.1.0"
VIAddVersionKey "CompanyName" "Sanctuary Motion"
!define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\SanctuaryMotionTest"
!define MUI_ICON "SundayMotion.ico"
!define MUI_UNICON "SundayMotion.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TEXT "Private evaluation only. This unsigned build installs for your Windows account. In-app updates are disabled."
!define MUI_FINISHPAGE_RUN "$INSTDIR\Application\Sanctuary Motion.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Open Sanctuary Motion TEST"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Function .onInit
 SetShellVarContext current
 StrCpy $INSTDIR "$LOCALAPPDATA\Programs\Sanctuary Motion Test"
 ${IfNot} ${RunningX64}
  MessageBox MB_ICONSTOP "Sanctuary Motion requires 64-bit Windows."
  Abort
 ${EndIf}
 ${IfNot} ${AtLeastWin10}
  MessageBox MB_ICONSTOP "Sanctuary Motion requires Windows 10 or later."
  Abort
 ${EndIf}
FunctionEnd
Section "Sanctuary Motion TEST"
 SetOutPath "$INSTDIR\Application"
 File /r "${BUILD_PAYLOAD}\*"
 File "SundayMotion.ico"
 CreateDirectory "$SMPROGRAMS\Sanctuary Motion Test"
 CreateShortCut "$SMPROGRAMS\Sanctuary Motion Test\Sanctuary Motion Test.lnk" "$INSTDIR\Application\Sanctuary Motion.exe" "" "$INSTDIR\Application\SundayMotion.ico"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 WriteRegStr HKCU "${REGKEY}" "DisplayName" "Sanctuary Motion TEST"
 WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "1.1.0"
 WriteRegStr HKCU "${REGKEY}" "Publisher" "Sanctuary Motion"
 WriteRegStr HKCU "${REGKEY}" "InstallLocation" "$INSTDIR"
 WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\Application\SundayMotion.ico"
 WriteRegStr HKCU "${REGKEY}" "UninstallString" '$\"$INSTDIR\Uninstall.exe$\"'
 WriteRegDWORD HKCU "${REGKEY}" "NoModify" 1
 WriteRegDWORD HKCU "${REGKEY}" "NoRepair" 1
SectionEnd
Function un.onInit
 SetShellVarContext current
 StrCpy $INSTDIR "$LOCALAPPDATA\Programs\Sanctuary Motion Test"
FunctionEnd
Section "Uninstall"
 SetOutPath "$TEMP"
 Delete "$SMPROGRAMS\Sanctuary Motion Test\Sanctuary Motion Test.lnk"
 RMDir "$SMPROGRAMS\Sanctuary Motion Test"
 RMDir /r "$INSTDIR\Application"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 DeleteRegKey HKCU "${REGKEY}"
SectionEnd
