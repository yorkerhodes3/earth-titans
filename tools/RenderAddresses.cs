// Optional Windows maintainer utility. No generation tools are needed to play.
// Build with Framework csc, the System.Runtime and WindowsRuntime interop facades,
// and the Windows.Media, Windows.Foundation and Windows.Storage OS metadata.
// node tools\forum-lines.js | RenderAddresses.exe docs\voices
using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;
using System.Collections.Generic;
using Windows.Foundation;
using Windows.Media.MediaProperties;
using Windows.Media.SpeechSynthesis;
using Windows.Media.Transcoding;
using Windows.Storage.Streams;

class RenderAddresses {
    static void Wait(IAsyncInfo operation) {
        while (operation.Status == AsyncStatus.Started) Thread.Sleep(15);
        if (operation.Status != AsyncStatus.Completed) throw operation.ErrorCode ?? new IOException("Media operation cancelled.");
    }
    static byte[] Record(string text, bool ssml, SpeechSynthesizer voice, MediaEncodingProfile profile) {
        var synth = ssml ? voice.SynthesizeSsmlToStreamAsync(text) : voice.SynthesizeTextToStreamAsync(text);
        Wait(synth);
        using (var spoken = synth.GetResults())
        using (var mp3 = new InMemoryRandomAccessStream()) {
            var prepare = new MediaTranscoder().PrepareStreamTranscodeAsync(spoken, mp3, profile); Wait(prepare);
            var job = prepare.GetResults();
            if (!job.CanTranscode) throw new InvalidOperationException(job.FailureReason.ToString());
            var encode = job.TranscodeAsync(); Wait(encode); encode.GetResults();
            using (var reader = new DataReader(mp3.GetInputStreamAt(0))) {
                var bytes = new byte[checked((int)mp3.Size)];
                var load = reader.LoadAsync((uint)bytes.Length); Wait(load);
                if (bytes.Length == 0 || load.GetResults() != bytes.Length)
                    throw new IOException("Incomplete speech recording.");
                reader.ReadBytes(bytes);
                return bytes;
            }
        }
    }
    static void Main(string[] args) {
        bool street = args.Length == 2 && args[1] == "--street";
        if (args.Length != 1 && !street) throw new ArgumentException("Supply docs\\voices and optionally --street.");
        var clips = new Dictionary<string, byte[]>();
        var profile = MediaEncodingProfile.CreateMp3(AudioEncodingQuality.Low);
        profile.Audio.ChannelCount = 1; profile.Audio.SampleRate = 24000; profile.Audio.Bitrate = 48000;
        using (var voice = new SpeechSynthesizer()) {
            string line;
            while ((line = Console.ReadLine()) != null) {
                var fields = line.Split('\t');
                if (fields.Length != 4 || !System.Text.RegularExpressions.Regex.IsMatch(fields[0], street ?
                    @"^(?:man|woman|child)-[a-z]+-[1-9]-[1-9]$" : @"^(?:(?:mark|zira)-(?:case-[1-4]|seat-[1-8]|case-1-plain)|zira-case-1-original)$"))
                    throw new InvalidDataException("Invalid forum take.");
                var plain = fields[0].EndsWith("-plain") || fields[0].EndsWith("-original");
                var name = fields[0].StartsWith("mark-") || fields[0].StartsWith("man-") ? "Microsoft Mark" : "Microsoft Zira";
                if (fields[1] != name || fields[2] != (plain ? "text" : "ssml")) throw new InvalidDataException("Voice or delivery mismatch.");
                voice.Voice = SpeechSynthesizer.AllVoices.Single(v => v.Language == "en-US" && v.DisplayName == name);
                clips.Add(fields[0], Record(Encoding.UTF8.GetString(Convert.FromBase64String(fields[3])), !plain, voice, profile));
            }
        }
        var utf8 = new UTF8Encoding(false);
        if (street) {
            foreach (var kind in new[] {"woman", "man", "child"}) {
                var takes = clips.Where(c => c.Key.StartsWith(kind + "-")).Select(c => "\"" + c.Key + "\":\"" + Convert.ToBase64String(c.Value) + "\"").ToArray();
                if (takes.Length == 0) throw new InvalidDataException("Missing street cast: " + kind);
                File.WriteAllText(Path.Combine(args[0], "street-" + kind + ".js"), "Object.assign(globalThis.MeridianStreetTakes=globalThis.MeridianStreetTakes||{}, {\n" + string.Join(",\n", takes) + "\n});\n", utf8);
            }
            return;
        }
        if (clips.Count != 27) throw new InvalidDataException("Expected two casts of twelve passages and three matched controls.");
        // Wrap the approved MP3 without re-synthesis so the spatial player also works on file://.
        clips.Add("archel-case-1", File.ReadAllBytes(Path.Combine(args[0], "archel-case-1.mp3")));
        var sizes = new List<string>();
        foreach (var clip in clips) {
            string js = "(globalThis.MeridianForumTakes=globalThis.MeridianForumTakes||{})[\"" + clip.Key
                + "\"]=\"" + Convert.ToBase64String(clip.Value) + "\";\n";
            File.WriteAllText(Path.Combine(args[0], clip.Key + ".js"), js, utf8);
            sizes.Add("\"" + clip.Key + "\":" + utf8.GetByteCount(js));
        }
        var original = new FileInfo(Path.Combine(args[0], "..", "voice-bank.js"));
        sizes.Add("\"legacy\":" + original.Length);
        File.WriteAllText(Path.Combine(args[0], "sizes.js"), "globalThis.MeridianVoiceSizes={\n"
            + string.Join(",\n", sizes) + "\n};\n", utf8);
    }
}
