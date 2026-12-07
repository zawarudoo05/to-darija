package com.translator.rest_translator;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.media.Content;

/**
 * TranslatorResource
 */

@RestController
@OpenAPIDefinition(info = @Info(title = "Translator Rest API - Definition", version = "1.0", description = " Operations to manipulate a Translator"))
@RequestMapping("/translator")
@CrossOrigin(originPatterns = "*")
public class TranslatorResource {

    private final LLMClient llmClient;

    public TranslatorResource(LLMClient llmClient) {
        this.llmClient = llmClient;
    }

    @Operation(summary = "translates the input text from its original language to arabic moroccan dialect ")
    @PostMapping(value = "/translate", consumes = MediaType.TEXT_PLAIN_VALUE, produces = MediaType.TEXT_PLAIN_VALUE)
    public String translate(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(

                    description = "input text to be translated", required = true, content = @Content(mediaType = MediaType.TEXT_PLAIN_VALUE))

            @RequestBody String text) {
        // handling invalid/undesired input
        if (text == null || text.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "text must not be empty ");
        }

        return llmClient.translate(text);
    }

}
