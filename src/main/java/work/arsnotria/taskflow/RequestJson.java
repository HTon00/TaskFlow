package work.arsnotria.taskflow;

import java.lang.reflect.InvocationTargetException;

import com.fasterxml.jackson.annotation.JsonProperty;

import tools.jackson.databind.ObjectMapper;
import work.arsnotria.taskflow.request.BaseRequest;

public class RequestJson {
	
	@JsonProperty("class")
	private String className;
	@JsonProperty("content")
	private String content;
	
	public BaseRequest toRequest() {
		System.out.println(content);
		try {
	        System.out.println(className);
		    Class<?> clazz = Class.forName("work.arsnotria.taskflow.request." + className);

		    Class<? extends BaseRequest> targetCl = clazz.asSubclass(BaseRequest.class);

		    if(content == null || content == "") {
		        return targetCl.getDeclaredConstructor().newInstance();
		    }else {
		        ObjectMapper mapper = new ObjectMapper();
		        BaseRequest hoge = mapper.readValue(content, targetCl);
		        
		        System.out.println(hoge);
		        return hoge;
		    }
		    

		} catch (ClassNotFoundException | ClassCastException e) {
		    e.printStackTrace();
		} catch (IllegalArgumentException e) {
			// TODO 自動生成された catch ブロック
			e.printStackTrace();
		} catch (InvocationTargetException e) {
			// TODO 自動生成された catch ブロック
			e.printStackTrace();
		} catch (NoSuchMethodException e) {
			// TODO 自動生成された catch ブロック
			e.printStackTrace();
		} catch (InstantiationException e) {
			// TODO 自動生成された catch ブロック
			e.printStackTrace();
		} catch (IllegalAccessException e) {
			// TODO 自動生成された catch ブロック
			e.printStackTrace();
		}

		return null;
	}
}
