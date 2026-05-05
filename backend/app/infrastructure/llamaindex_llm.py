from __future__ import annotations

from typing import Optional
import logging

from llama_index.core.settings import Settings

from app.application.ports import LLMPort, TokenCounts
from app.domain.errors import UpstreamError


logger = logging.getLogger("uvicorn")


class LlamaIndexLLMAdapter(LLMPort):
    def reset_token_counter(self) -> None:
        if hasattr(Settings, "token_counter"):
            Settings.token_counter.reset_counts()

    def complete(self, prompt: str) -> str:
        # Retry once with stricter anti-recitation instructions if Gemini blocks response.
        prompts = [
            prompt,
            (
                f"{prompt}\n\n"
                "INSTRUCAO EXTRA DE SEGURANCA:\n"
                "- Nao reproduza trechos literais das fontes.\n"
                "- Parafraseie em linguagem propria e objetiva.\n"
                "- Gere conteudo original em JSON valido."
            ),
        ]

        last_error: Exception | None = None
        for idx, current_prompt in enumerate(prompts):
            try:
                response = Settings.llm.complete(current_prompt)
                if hasattr(response, "text"):
                    return response.text
                return str(response)
            except RuntimeError as exc:
                last_error = exc
                message = str(exc)
                if "Response was terminated early: RECITATION" in message and idx < len(prompts) - 1:
                    logger.warning("Gemini retornou RECITATION; tentando novamente com prompt anti-recitation")
                    continue
                if "Response was terminated early: RECITATION" in message:
                    raise UpstreamError(
                        "A IA bloqueou a resposta por semelhanca textual (RECITATION). Tente novamente com outra unidade ou descricao."
                    ) from exc
                raise

        raise UpstreamError("Falha ao gerar conteudo com o modelo de IA") from last_error

    def get_token_counts(self) -> Optional[TokenCounts]:
        if not hasattr(Settings, "token_counter"):
            return None
        counter = Settings.token_counter
        return TokenCounts(
            prompt=int(getattr(counter, "prompt_llm_token_count", 0)),
            completion=int(getattr(counter, "completion_llm_token_count", 0)),
            total=int(getattr(counter, "total_llm_token_count", 0)),
        )

