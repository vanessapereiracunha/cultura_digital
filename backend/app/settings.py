import os
import sys
from typing import Dict
import hashlib
import random

from llama_index.core.settings import Settings
from llama_index.core.base.embeddings.base import BaseEmbedding
from pydantic import Field


def init_settings():
    hf_cache_dir = os.getenv("HF_HOME") or os.getenv("TRANSFORMERS_CACHE") or ""
    if not hf_cache_dir:
        try:
            from app.config import DATA_DIR

            cache_root = os.path.join(str(DATA_DIR), ".cache")
            os.makedirs(cache_root, exist_ok=True)
            os.environ.setdefault("HF_HOME", os.path.join(cache_root, "huggingface"))
            os.environ.setdefault("TRANSFORMERS_CACHE", os.path.join(cache_root, "transformers"))
            os.environ.setdefault("HF_HUB_CACHE", os.path.join(cache_root, "hf_hub"))
        except Exception:
            pass

    model_provider = os.getenv("LLM_PROVIDER") or os.getenv("MODEL_PROVIDER")
    match model_provider:
        case "openai":
            init_openai()
        case "groq":
            init_groq()
        case "ollama":
            init_ollama()
        case "anthropic":
            init_anthropic()
        case "gemini":
            init_gemini()
        case "mistral":
            init_mistral()
        case "azure-openai":
            init_azure_openai()
        case _:
            raise ValueError(f"Invalid model provider: {model_provider}")

    Settings.chunk_size = int(os.getenv("CHUNK_SIZE", "1024"))
    Settings.chunk_overlap = int(os.getenv("CHUNK_OVERLAP", "20"))

    # Test runs should not require heavy embedding dependencies during app import.
    skip_embeddings = os.getenv("SKIP_EMBEDDINGS_INIT", "").strip().lower() in {"1", "true", "yes"}
    if "pytest" in sys.modules and not skip_embeddings:
        skip_embeddings = True

    if skip_embeddings:
        return

    embeddings_provider = os.getenv("EMBEDDINGS_PROVIDER") or os.getenv("EMBEDDING_PROVIDER")
    if embeddings_provider:
        init_embeddings(embeddings_provider)
    elif model_provider == "gemini":
        init_embeddings(os.getenv("DEFAULT_GEMINI_EMBEDDINGS_PROVIDER", "fastembed"))


def init_embeddings(provider: str):
    provider = (provider or "").strip().lower()

    match provider:
        case "fastembed" | "fast" | "local":
            init_fastembed()
        case "huggingface" | "hf":
            from llama_index.embeddings.huggingface import HuggingFaceEmbedding

            Settings.embed_model = HuggingFaceEmbedding(model_name=os.getenv("EMBEDDING_MODEL"))
        case "openai":
            from llama_index.embeddings.openai import OpenAIEmbedding

            dimensions = os.getenv("EMBEDDING_DIM")
            config = {
                "model": os.getenv("EMBEDDING_MODEL"),
                "dimensions": int(dimensions) if dimensions is not None else None,
            }
            Settings.embed_model = OpenAIEmbedding(**config)
        case "mistral":
            from llama_index.embeddings.mistralai import MistralAIEmbedding

            Settings.embed_model = MistralAIEmbedding(model_name=os.getenv("EMBEDDING_MODEL"))
        case "azure-openai":
            from llama_index.embeddings.azure_openai import AzureOpenAIEmbedding

            embedding_deployment = os.environ["AZURE_OPENAI_EMBEDDING_DEPLOYMENT"]
            dimensions = os.getenv("EMBEDDING_DIM")

            azure_config = {
                "api_key": os.environ["AZURE_OPENAI_API_KEY"],
                "azure_endpoint": os.environ["AZURE_OPENAI_ENDPOINT"],
                "api_version": os.getenv("AZURE_OPENAI_API_VERSION")
                or os.getenv("OPENAI_API_VERSION"),
            }

            Settings.embed_model = AzureOpenAIEmbedding(
                model=os.getenv("EMBEDDING_MODEL"),
                dimensions=int(dimensions) if dimensions is not None else None,
                deployment_name=embedding_deployment,
                **azure_config,
            )
        case "ollama":
            from llama_index.embeddings.ollama import OllamaEmbedding

            base_url = os.getenv("OLLAMA_BASE_URL") or "http://127.0.0.1:11434"
            Settings.embed_model = OllamaEmbedding(
                base_url=base_url,
                model_name=os.getenv("EMBEDDING_MODEL"),
            )
        case "simple" | "simple-local" | "debug":
            Settings.embed_model = _SimpleLocalEmbedding(dim=int(os.getenv("EMBEDDING_DIM", "768")))
        case _:
            raise ValueError(f"Invalid embeddings provider: {provider}")


def init_ollama():
    from llama_index.embeddings.ollama import OllamaEmbedding
    from llama_index.llms.ollama.base import DEFAULT_REQUEST_TIMEOUT, Ollama

    base_url = os.getenv("OLLAMA_BASE_URL") or "http://127.0.0.1:11434"
    request_timeout = float(
        os.getenv("OLLAMA_REQUEST_TIMEOUT", DEFAULT_REQUEST_TIMEOUT)
    )
    Settings.embed_model = OllamaEmbedding(
        base_url=base_url,
        model_name=os.getenv("EMBEDDING_MODEL"),
    )
    Settings.llm = Ollama(
        base_url=base_url, model=os.getenv("MODEL"), request_timeout=request_timeout
    )


def init_openai():
    from llama_index.core.constants import DEFAULT_TEMPERATURE
    from llama_index.embeddings.openai import OpenAIEmbedding
    from llama_index.llms.openai import OpenAI

    max_tokens = os.getenv("LLM_MAX_TOKENS")
    config = {
        "model": os.getenv("MODEL"),
        "temperature": float(os.getenv("LLM_TEMPERATURE", DEFAULT_TEMPERATURE)),
        "max_tokens": int(max_tokens) if max_tokens is not None else None,
    }
    Settings.llm = OpenAI(**config)

    dimensions = os.getenv("EMBEDDING_DIM")
    config = {
        "model": os.getenv("EMBEDDING_MODEL"),
        "dimensions": int(dimensions) if dimensions is not None else None,
    }
    Settings.embed_model = OpenAIEmbedding(**config)


def init_azure_openai():
    from llama_index.core.constants import DEFAULT_TEMPERATURE
    from llama_index.embeddings.azure_openai import AzureOpenAIEmbedding
    from llama_index.llms.azure_openai import AzureOpenAI

    llm_deployment = os.environ["AZURE_OPENAI_LLM_DEPLOYMENT"]
    embedding_deployment = os.environ["AZURE_OPENAI_EMBEDDING_DEPLOYMENT"]
    max_tokens = os.getenv("LLM_MAX_TOKENS")
    temperature = os.getenv("LLM_TEMPERATURE", DEFAULT_TEMPERATURE)
    dimensions = os.getenv("EMBEDDING_DIM")

    azure_config = {
        "api_key": os.environ["AZURE_OPENAI_API_KEY"],
        "azure_endpoint": os.environ["AZURE_OPENAI_ENDPOINT"],
        "api_version": os.getenv("AZURE_OPENAI_API_VERSION")
        or os.getenv("OPENAI_API_VERSION"),
    }

    Settings.llm = AzureOpenAI(
        model=os.getenv("MODEL"),
        max_tokens=int(max_tokens) if max_tokens is not None else None,
        temperature=float(temperature),
        deployment_name=llm_deployment,
        **azure_config,
    )

    Settings.embed_model = AzureOpenAIEmbedding(
        model=os.getenv("EMBEDDING_MODEL"),
        dimensions=int(dimensions) if dimensions is not None else None,
        deployment_name=embedding_deployment,
        **azure_config,
    )


def init_fastembed():
    """
    Use local embeddings. Prefer Qdrant FastEmbed if available,
    otherwise fallback to HuggingFace Sentence-Transformers.
    """
    raw_model = (os.getenv("EMBEDDING_MODEL") or "").strip()
    default_model = "sentence-transformers/all-MiniLM-L6-v2"

    embed_model_map: Dict[str, str] = {
        "all-MiniLM-L6-v2": "sentence-transformers/all-MiniLM-L6-v2",
        "paraphrase-multilingual-mpnet-base-v2": "sentence-transformers/paraphrase-multilingual-mpnet-base-v2",  # noqa: E501
    }

    model_name = embed_model_map.get(raw_model)
    if model_name is None:
        if raw_model and ("/" in raw_model or "\\" in raw_model):
            model_name = raw_model
        else:
            model_name = default_model

    try:
        from llama_index.embeddings.fastembed import FastEmbedEmbedding

        Settings.embed_model = FastEmbedEmbedding(model_name=model_name)
    except Exception:
        from llama_index.embeddings.huggingface import HuggingFaceEmbedding

        Settings.embed_model = HuggingFaceEmbedding(model_name=model_name)


def _resolve_model_name(model_map: Dict[str, str], provider_name: str) -> str:
    model_key = (os.getenv("MODEL") or "").strip()
    if not model_key:
        raise ValueError(f"MODEL environment variable is required for provider '{provider_name}'")

    resolved = model_map.get(model_key)
    if resolved:
        return resolved

    supported = ", ".join(sorted(model_map))
    raise ValueError(
        f"Invalid MODEL '{model_key}' for provider '{provider_name}'. Supported values: {supported}"
    )


def init_groq():
    from llama_index.llms.groq import Groq

    model_map: Dict[str, str] = {
        "llama3-8b": "llama3-8b-8192",
        "llama3-70b": "llama3-70b-8192",
        "mixtral-8x7b": "mixtral-8x7b-32768",
    }

    Settings.llm = Groq(model=_resolve_model_name(model_map, "groq"))
    # Groq does not provide embeddings, so we use FastEmbed instead
    init_fastembed()


def init_anthropic():
    from llama_index.llms.anthropic import Anthropic

    model_map: Dict[str, str] = {
        "claude-3-opus": "claude-3-opus-20240229",
        "claude-3-sonnet": "claude-3-sonnet-20240229",
        "claude-3-haiku": "claude-3-haiku-20240307",
        "claude-2.1": "claude-2.1",
        "claude-instant-1.2": "claude-instant-1.2",
    }

    Settings.llm = Anthropic(model=_resolve_model_name(model_map, "anthropic"))
    # Anthropic does not provide embeddings, so we use FastEmbed instead
    init_fastembed()


def init_gemini():
    from llama_index.llms.google_genai import GoogleGenAI
    from llama_index.core.callbacks import CallbackManager, TokenCountingHandler
    from llama_index.core.base.llms.types import CompletionResponse, LLMMetadata
    from llama_index.core.llms.custom import CustomLLM
    from app.domain.errors import NotConfiguredError
    
    # Configuração do contador de tokens
    token_counter = TokenCountingHandler(
        verbose=True  # Opcional: logar no console
    )
    callback_manager = CallbackManager([token_counter])
    
    raw_model = os.getenv("MODEL") or ""
    clean_model_name = raw_model.replace("models/", "")
    
    class _UnavailableGeminiLLM(CustomLLM):
        def __init__(self, reason: Exception):
            super().__init__()
            self._reason = reason

        @property
        def metadata(self) -> LLMMetadata:
            return LLMMetadata(model_name="gemini-unavailable")

        def complete(self, prompt: str, **kwargs) -> CompletionResponse:
            raise NotConfiguredError(
                "LLM Gemini não está configurado corretamente (GOOGLE_API_KEY inválida/expirada). "
                "Atualize o arquivo backend/.env e reinicie o backend."
            ) from self._reason

        def stream_complete(self, prompt: str, **kwargs):
            raise NotConfiguredError(
                "LLM Gemini não está configurado corretamente (GOOGLE_API_KEY inválida/expirada). "
                "Atualize o arquivo backend/.env e reinicie o backend."
            ) from self._reason

    try:
        Settings.llm = GoogleGenAI(
            model=clean_model_name,
            callback_manager=callback_manager
        )
    except Exception as exc:
        Settings.llm = _UnavailableGeminiLLM(exc)
    Settings.callback_manager = callback_manager
    # Armazenar o counter para acesso fácil
    Settings.token_counter = token_counter
    
    Settings.embed_model = _SimpleLocalEmbedding(dim=int(os.getenv("EMBEDDING_DIM", "768")))


def init_mistral():
    from llama_index.embeddings.mistralai import MistralAIEmbedding
    from llama_index.llms.mistralai import MistralAI

    Settings.llm = MistralAI(model=os.getenv("MODEL"))
    Settings.embed_model = MistralAIEmbedding(model_name=os.getenv("EMBEDDING_MODEL"))


class _SimpleLocalEmbedding(BaseEmbedding):
    dim: int = Field(default=768)
    embed_batch_size: int = Field(default=8)

    def _embed(self, text: str) -> list[float]:
        seed = int(hashlib.sha256(text.encode("utf-8")).hexdigest(), 16) % (2**32)
        rng = random.Random(seed)
        return [rng.uniform(-1.0, 1.0) for _ in range(self.dim)]

    def _get_text_embedding(self, text: str) -> list[float]:
        return self._embed(text or "")

    def _get_query_embedding(self, query: str) -> list[float]:
        return self._embed(query or "")

    async def _aget_query_embedding(self, query: str) -> list[float]:
        return self._embed(query or "")

    def get_text_embedding(self, text: str) -> list[float]:
        return self._embed(text or "")

    def get_text_embedding_batch(self, texts: list[str], show_progress: bool = False, **kwargs) -> list[list[float]]:
        return [self._embed(t or "") for t in texts]
