# Ollama Setup Guide for Personal Finance Assistant

Your Personal Finance Assistant has been successfully updated to use **Ollama** instead of the paid OpenAI API. This means your financial data stays on your machine, and you'll never pay for AI inference again!

## What Changed?

- ✅ **Removed** OpenAI API dependency (paid service)
- ✅ **Added** OllamaService for local AI inference
- ✅ **Updated** configuration files to point to Ollama
- ✅ **Maintained** all existing functionality (financial advice, spending summaries, chat)

## Installation Steps

### Step 1: Download and Install Ollama

1. Visit [ollama.com/download](https://ollama.com/download)
2. Download the installer for your operating system (Windows, macOS, or Linux)
3. Run the installer and follow the prompts
4. Restart your computer after installation (recommended)

### Step 2: Start Ollama

After installation, open a terminal/command prompt and run:

```bash
ollama serve
```

This starts the Ollama server on `http://localhost:11434` (the default port your app expects).

**Note:** Keep this terminal window open while using your Personal Finance Assistant.

### Step 3: Download a Model

In a **new terminal/command prompt**, run:

```bash
ollama run llama3.1
```

This will download the Llama 3.1 model (~4.7 GB). The first time you run this, it will take a few minutes to download.

**Alternative Models** (if you prefer something smaller or faster):

- `ollama run mistral` - Smaller, faster (~4.1 GB)
- `ollama run neural-chat` - Optimized for conversations (~4.1 GB)
- `ollama run dolphin-mixtral` - More capable (~26 GB, requires more resources)

### Step 4: Verify Ollama is Running

To test if Ollama is working correctly, run:

```bash
curl http://localhost:11434/api/tags
```

You should see a JSON response listing your downloaded models.

## Running Your App

Once Ollama is running and you have a model downloaded:

1. Open your Personal Finance Assistant project in Visual Studio
2. Build and run the application as usual
3. The app will automatically use your local Ollama instance instead of OpenAI

## Troubleshooting

### "Error: Ollama is not running"

**Solution:** Make sure you have:
1. Installed Ollama from [ollama.com/download](https://ollama.com/download)
2. Started Ollama with `ollama serve` in a terminal
3. Downloaded a model with `ollama run llama3.1`

### "Model not found: llama3.1"

**Solution:** Download the model first:
```bash
ollama run llama3.1
```

### Slow Responses

**Possible causes:**
- Your computer is processing the model (first request is always slower)
- The model is too large for your system resources
- Try a smaller model like `mistral`

### High CPU/Memory Usage

**Solution:** Try a smaller model:
```bash
ollama run mistral
```

Then update the model name in `OllamaService.cs` (line 14):
```csharp
private readonly string _model = "mistral"; // Change from "llama3.1" to "mistral"
```

## Configuration

The Ollama base URL is configured in:
- `appsettings.json` (production)
- `appsettings.Development.json` (development)

Default: `http://localhost:11434`

To change it, edit the JSON files:
```json
"Ollama": {
  "BaseUrl": "http://your-custom-url:port"
}
```

## Performance Tips

1. **First Request:** The first request after starting Ollama may take 10-30 seconds (model loads into memory)
2. **Subsequent Requests:** Should be much faster (2-5 seconds)
3. **GPU Acceleration:** If your computer has an NVIDIA or AMD GPU, Ollama can use it for faster inference. Check [ollama.com](https://ollama.com) for GPU setup instructions.

## File Changes Summary

- **New File:** `PersonalFinanceAssistant.Infrastructure/Services/OllamaService.cs`
- **Modified:** `PersonalFinanceAssistant.Infrastructure/DependencyInjection.cs`
- **Modified:** `PersonalFinanceAssistant.Api/appsettings.json`
- **Modified:** `PersonalFinanceAssistant.Api/appsettings.Development.json`

## Need Help?

- **Ollama Documentation:** https://github.com/ollama/ollama
- **Available Models:** https://ollama.com/library
- **Community Support:** https://github.com/ollama/ollama/discussions

---

**Enjoy your free, private, and powerful AI-powered Personal Finance Assistant!** 🚀
