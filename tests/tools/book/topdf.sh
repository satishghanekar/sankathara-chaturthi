#!/bin/bash
# Word for Mac renders the .docx (with its embedded Tiro fonts) to PDF: topdf.sh in.docx out.pdf. It works inside
# Word's own folder (its sandbox), so no file dialog opens. Word must be installed; it is opened if it isn't running.
set -e
C="$HOME/Library/Containers/com.microsoft.Word/Data/Documents"
mkdir -p "$C"
cp "$1" "$C/sankatahara-book.docx"
rm -f "$C/sankatahara-book.pdf"
open -g -a "Microsoft Word"
osascript <<OSA
with timeout of 180 seconds
tell application "Microsoft Word"
  repeat until it is running
    delay 1
  end repeat
  delay 3
  open POSIX file "$C/sankatahara-book.docx"
  set d to active document
  save as d file name "$C/sankatahara-book.pdf" file format format PDF
  close d saving no
end tell
end timeout
OSA
cp "$C/sankatahara-book.pdf" "$2"
rm -f "$C"/sankatahara-book.*
