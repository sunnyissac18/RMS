package com.rms.controller;

import com.rms.entity.Skill;
import com.rms.repository.SkillRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/skills")
@RequiredArgsConstructor
public class SkillController {

    private final SkillRepository skillRepository;

    /** Public — list all available skills (for job posting form dropdowns). */
    @GetMapping
    public ResponseEntity<List<Skill>> getAllSkills() {
        return ResponseEntity.ok(skillRepository.findAll());
    }

    /** Admin — add a new skill to the registry. */
    @PostMapping
    public ResponseEntity<Skill> addSkill(@RequestBody Map<String, String> body) {
        String name = body.get("name");
        if (name == null || name.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        // Return existing skill if already present (idempotent)
        return skillRepository.findByName(name.trim())
                .map(ResponseEntity::ok)
                .orElseGet(() -> {
                    Skill skill = new Skill();
                    skill.setName(name.trim());
                    return ResponseEntity.status(HttpStatus.CREATED).body(skillRepository.save(skill));
                });
    }
}
