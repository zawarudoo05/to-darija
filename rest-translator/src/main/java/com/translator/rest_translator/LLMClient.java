package com.translator.rest_translator;

import org.springframework.stereotype.Service;

import com.google.genai.Client;
import com.google.genai.gaos.models.interactions.CreateModelInteraction;
import com.google.genai.gaos.models.interactions.Interaction;
import com.google.genai.gaos.models.interactions.InteractionsInput;
import com.google.genai.gaos.models.interactions.Model;
import com.google.genai.gaos.models.operations.CreateInteractionRequestBody;

import io.github.cdimascio.dotenv.Dotenv;
import jakarta.annotation.PreDestroy;

/**
 * LLMClient
 */
@Service
public class LLMClient {

    private Client googleClient;

    private final String translationPrompt = "Translate the following text from its original language To Moroccan arabic dialect/darija. \n You don't necesseraly have to translate it word for word, the goal is a text that makes sense to an arabic/moroccan reader that is closest to the original.\n for the response format, just send the output(tanslated) text, no details on each word, no explanation why or anything else. and make sure it conforms with how arabic wrods&phrases are written/ordered and correct arabic punctuation \n here's the text:  ";

    public LLMClient() {

        // retrieving the google api key from the .env file
        Dotenv dotenv = Dotenv.load();
        String apiKey = dotenv.get("GOOGLE_API_KEY");

        // initializing the client
        googleClient = Client.builder().apiKey(apiKey).build();

    };

    public String translate(String text) {

        // adding the output text (to be translated) to the prompt
        String prompt = translationPrompt + text;

        CreateModelInteraction params = CreateModelInteraction.builder()
                .model(Model.of("gemini-3.5-flash-lite"))
                .input(InteractionsInput.of(prompt))
                .build();

        // long start = System.nanoTime();
        Interaction interaction = this.googleClient.interactions.create(CreateInteractionRequestBody.of(params))
                .interaction().get();

        // System.out.printf("API call took %.1f s%n",
        // (System.nanoTime() - start) / 1_000_000_000.0);

        String outputText = interaction.outputText().orElse("");

        return outputText;
    }

    @PreDestroy
    public void close() {
        googleClient.close();
    }

    // for testing purpose
    public static void main(String[] args) {
        LLMClient llm = new LLMClient();
        String result = llm.translate("why are we here, just to suffer");
        System.out.println(result);

    }

}
