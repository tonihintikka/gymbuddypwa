import XCTest

@MainActor
final class Phone: XCTestCase {
    let board = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    let web = XCUIApplication(bundleIdentifier: "com.apple.webapp")

    func launchQA() {
        XCUIDevice.shared.press(.home)
        let icon = board.icons["GymTrack QA"].firstMatch
        XCTAssertTrue(icon.waitForExistence(timeout: 5))
        if !icon.isHittable { board.swipeLeft() }
        icon.tap()
        XCTAssertTrue(web.wait(for: .runningForeground, timeout: 10))
    }

    func button(_ label: String) -> XCUIElement {
        let element = web.descendants(matching: .any)[label].firstMatch
        XCTAssertTrue(element.waitForExistence(timeout: 5), label)
        return element
    }

    func capture(_ name: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }

    func testInstalledWorkout() {
        continueAfterFailure = false
        launchQA()
        defer { web.terminate() }
        XCTAssertTrue(web.buttons["Workout"].waitForExistence(timeout: 10))
        // Let a waiting service worker activate on the start screen.
        sleep(3)
        button("Workout").tap()
        XCTAssertFalse(web.buttons["Finish Workout"].exists, "Use a QA profile with no active workout.")
        button("Edit exercises").tap()
        button("Add Exercise").tap()
        let name = web.textFields.firstMatch
        XCTAssertTrue(name.waitForExistence(timeout: 5))
        name.tap()
        name.typeText("Test curl")
        XCTAssertEqual(name.value as? String, "Test curl")
        capture("Exercise editor with keyboard")
        button("Close").tap()
        button("Open guide: Bench Press").tap()
        XCTAssertTrue(button("Side").exists)
        capture("Library guide")
        button("Close").tap()
        button("← Back").tap()
        if web.buttons["Select Day"].exists {
            button("Select Day").tap()
        }
        button("Start Day 4 - Lower B").tap()
        for _ in 0..<3 { button("Next").tap() }
        capture("Hack squat")
        button("Exercise guide: Hack Squat").tap()
        XCTAssertTrue(button("Side").exists)
        capture("3D guide")
        button("Side").tap()
        capture("Side view")
        button("Close").tap()

        let weight = web.textFields.element(boundBy: 0)
        let reps = web.textFields.element(boundBy: 1)
        weight.tap()
        weight.typeText("42.5")
        reps.tap()
        reps.typeText("12")
        let keyboard = web.keyboards.firstMatch
        XCTAssertEqual(reps.value as? String, "12")
        for number in 1...2 {
            let log = button("Log set " + String(number))
            capture("Before set " + String(number))
            XCTAssertTrue(log.isHittable)
            // The keypad sometimes belongs to a different accessibility process.
            // Keep a screenshot for each tap even when XCTest cannot query its frame.
            if keyboard.exists {
                XCTAssertLessThanOrEqual(log.frame.maxY, keyboard.frame.minY)
            } else if board.keyboards.firstMatch.exists {
                XCTAssertLessThanOrEqual(log.frame.maxY, board.keyboards.firstMatch.frame.minY)
            }
            log.tap()
        }
        XCTAssertTrue(button("Log set 3").exists)
        capture("Two sets")
        web.terminate()
        launchQA()
        XCTAssertTrue(button("Log set 3").exists)
        button("Skip").tap()
        button("Alternatives").tap()
        button("Use Goblet Squat today").tap()
        XCTAssertTrue(button("Exercise guide: Goblet Squat").exists)
        let position = web.staticTexts["Exercise 4 / 6"].firstMatch
        XCTAssertTrue(position.waitForExistence(timeout: 3))
        capture("After equipment change")
        button("Finish Workout").tap()
        button("Save workout").tap()
        button("Done").tap()
    }
}
