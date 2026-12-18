# SRT and WebVTT to plain text

[Open the browser converter](https://labs.endflow.org/) · [Download the n8n workflow](https://labs.endflow.org/captions-to-text.json) · [Report an issue](https://github.com/Lythen-Labs/subtitle-to-text/issues)

Turn existing captions into a transcript, one line per cue. Use the browser for a single file or n8n for a batch. Neither version calls a transcription API. Audio and video files need to be transcribed first.

## Use the browser

Open the converter and choose **Try an example**, paste subtitles, or open a UTF-8 `.srt` or `.vtt` file up to 2 MB. Copy the transcript or download `transcript.txt`. No upload is involved. To work offline, download the repository, extract it and open `index.html` with the two JavaScript files and stylesheet beside it. No build or account is needed.

```srt
1
00:00:00,000 --> 00:00:02,600
The first train leaves at dawn.

2
00:00:02,650 --> 00:00:05,000
<i>Helsinki</i> is still asleep.
```

```text
The first train leaves at dawn.
Helsinki is still asleep.
```

## Use n8n

1. Download `captions-to-text.json`. In an empty n8n workflow, use **Import from File** and select the JSON.
2. Choose **Execute workflow**. Open **Export transcript** and download `transcript-1.txt` from its Binary output. The example should produce the two lines above.
3. In **Paste your subtitles**, replace `subtitles` with your own caption text. Run again. Nothing is scheduled, posted or emailed.
4. For a batch, connect your source directly to **Convert captions to transcript**. Supply a string named `subtitles` per input item, not a file path or binary attachment. Decode files upstream. Keep each string within 2,000,000 UTF-16 code units.

| Output | How to use it |
| --- | --- |
| **Export transcript** | One UTF-8 TXT attachment in `binary.data` per clean item. The number in the filename is its one-based input position. |
| **Review incomplete captions** | Inspect `issue`, `item`, `cues`, `skipped` and any partial `text`. Fix the source and rerun it. No partial file is exported. |

A missing field, oversized input, or unrecognized timestamp block goes to review without dropping valid items from the same batch. For a quick example, append a blank line and `broken cue` to the sample. Review should contain the two lines of dialogue and one skipped block. The browser lets you save partial text after a warning; the workflow is stricter.

The workflow uses built-in nodes only. It needs no credentials or community packages. n8n may store inputs and output files in execution history: check your retention settings before processing confidential captions. Repeating a run generates fresh attachments; choose a naming or overwrite policy before connecting a storage service.

## Format limits

Separate cues with blank lines. Standard comma and dot millisecond separators are supported. The converter joins lines within a cue, removes common inline markup and ignores WebVTT metadata blocks. It preserves repeated dialogue and does not merge overlapping live captions, translate, or validate playback timing. Treat output as plain text, not trusted HTML.
